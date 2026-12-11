"""Scripted batch production: recipes -> masters -> packages -> definition -> voice -> action.json -> index. Strictly serial.

  python tools/action-package-v3/produce.py --root <out root> [--profile default] [--model profile@version]
         [--recipes <file|dir|glob> ...] [--ids a,b] [--skins a,b] [--dry-run] [--verify-size 256 --verify-frames 0,60,120]

Default recipe set = every recipe in catalog/production/remaining219-r1/recipes and
catalog/production/remaining32-r4/groups/* (249 actions; dropped actions have no recipe).
Per action: render masters, compose the render package, build definition.json from the action text
(catalog/production/v3-text/<id>.json) with cue points read from the masters, synthesize + audit the voice,
and write packages/<id>/action.json. An action without text ends as 'needs-text'; any failure is logged
and the batch moves on (production-log.jsonl). Use --no-voice for render-only runs.
Each finished stage is skipped on re-run, so an interrupted batch resumes
with the same command. For new V6 fitness batches use --profile v6 and supply
an explicit --recipes selection. One render at a time (pass --heavy to wrap each render in
/workspace/bin/heavy on the Hark sandbox). Needs the app dev server (npm run dev -- --port 8830).
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import text as T  # noqa: E402
REPO = HERE.parent.parent
FITNESS_PRODUCTION = REPO / 'drill-anim/models/current-fitness-production.json'
DEFAULT_SETS = ['catalog/production/remaining219-r1/recipes/*.json', 'catalog/production/remaining32-r4/groups/*/*.json']


def collect(patterns):
    files = []
    for p in patterns:
        path = REPO / p if not Path(p).is_absolute() else Path(p)
        if path.is_dir():
            files += sorted(path.glob('*.json'))
        else:
            files += sorted(Path(x) for x in glob.glob(str(path)))
    seen, out = set(), []
    for f in files:
        r = json.loads(f.read_text('utf-8'))
        if r.get('format') != 'pose-hub-action-recipe@1':
            continue
        if r['id'] in seen:
            raise SystemExit(f'duplicate action id {r["id"]} in recipe sets')
        seen.add(r['id']); out.append((r['id'], f))
    return out


VENV = {**os.environ, 'PYTHONPATH': '/workspace/work/pylib' + os.pathsep + os.environ.get('PYTHONPATH', '')}
_PW_LIBS = '/workspace/work/pw148/libs'  # Hark sandbox: Chromium's missing system libs (no-op elsewhere)
if os.path.isdir(_PW_LIBS) and _PW_LIBS not in os.environ.get('LD_LIBRARY_PATH', ''):
    VENV['LD_LIBRARY_PATH'] = _PW_LIBS + (os.pathsep + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
for _k in ('NO_PROXY', 'no_proxy'):
    VENV[_k] = ','.join(x for x in ['127.0.0.1', 'localhost', os.environ.get(_k, '')] if x)


def ensure_dev_server(port=8830, *, host='127.0.0.1', app_dir=REPO, start=True):
    """Reuse a listening server or start Vite using its cross-platform Node entry."""
    import socket

    def up():
        try:
            with socket.create_connection((host, port), timeout=1):
                return True
        except OSError:
            return False

    if up():
        return None
    if not start:
        raise SystemExit(f'configured app server is unavailable at {host}:{port}')
    proc = subprocess.Popen(['node', str(app_dir / 'node_modules/vite/bin/vite.js'),
                             '--host', host, '--port', str(port), '--strictPort'],
                            cwd=app_dir, env=VENV, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        if proc.poll() is not None:
            raise SystemExit(f'dev server exited with status {proc.returncode} on port {port}')
        if up():
            return proc
        time.sleep(1)
    proc.kill()
    raise SystemExit(f'dev server did not start on port {port}')


def ensure_v6_dev_server():
    config_path = REPO / 'drill-anim/config.json'
    config = json.loads(config_path.read_text('utf-8'))
    url = urlsplit(os.environ.get('APP_URL') or config['app_url'])
    if not url.hostname or url.scheme not in ('http', 'https'):
        raise SystemExit(f'invalid app_url in {config_path}')
    app_dir = (config_path.parent / (os.environ.get('APP_DIR') or config['app_dir'])).resolve()
    local = url.hostname in ('127.0.0.1', 'localhost', '::1')
    return ensure_dev_server(url.port or (443 if url.scheme == 'https' else 80),
                             host=url.hostname, app_dir=app_dir, start=local and url.scheme == 'http')


HEAVY = [False]


def heavy(cmd):
    return ['/workspace/bin/heavy', '--'] + cmd if HEAVY[0] else cmd


def bundle(root: Path, aid: str):
    """packages/<id>/action.json: the one file a consumer opens (render package + definition + voice, with hashes)."""
    pdir = root / 'packages' / aid
    ref = lambda n: {'path': f'packages/{aid}/{n}', 'sha256': hashlib.sha256((pdir / n).read_bytes()).hexdigest()}
    d = json.loads((pdir / 'definition.json').read_text('utf-8'))
    v = json.loads((pdir / 'voice-manifest.json').read_text('utf-8'))
    p = json.loads((pdir / 'package.json').read_text('utf-8'))
    out = {'format': 'pose-hub-action@3', 'id': aid, 'name': d['definition']['name'],
           'layers': {'render': ref('package.json'), 'definition': ref('definition.json'), 'voice': ref('voice-manifest.json'),
                      'voiceCommon': {'path': 'voice/common/manifest.json'}},
           'status': {'render': 'sampled' if p['flags'].get('sampledOnly') else 'complete', 'voiceTechnical': v['status'],
                      'editorialReview': d['review']['editorial'], 'contentReview': v['contentReview'],
                      'manualListening': v['manualListening'], 'userAccepted': False, 'releaseEligible': False}}
    (pdir / 'action.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', 'utf-8')


def saved_action_state(pdir: Path) -> str:
    """Inspect an existing bundle without rewriting immutable stage outputs."""
    action = json.loads((pdir / 'action.json').read_text('utf-8'))
    if not isinstance(action, dict) or action.get('format') != 'pose-hub-action@3' or action.get('id') != pdir.name:
        raise ValueError(f'invalid saved action for {pdir.name}')
    manifests = {}
    for name, fmt, id_key in (
        ('package.json', 'pose-hub-action-package-v3@1', 'actionId'),
        ('definition.json', 'pose-hub-action-definition@3', 'id'),
        ('voice-manifest.json', 'pose-hub-voice@3', 'actionId'),
    ):
        data = json.loads((pdir / name).read_text('utf-8'))
        if not isinstance(data, dict) or data.get('format') != fmt or data.get(id_key) != pdir.name:
            raise ValueError(f'invalid saved {name} for {pdir.name}')
        manifests[name] = data
    status = action.get('status') or {}
    flags = manifests['package.json'].get('flags') or {}
    render = 'sampled' if flags.get('sampledOnly') else 'complete'
    if status.get('render') != render:
        raise ValueError(f'incomplete saved render for {pdir.name}')
    voice = manifests['voice-manifest.json']
    if status.get('voiceTechnical') != 'technical-passed' or voice.get('status') != 'technical-passed' or (voice.get('summary') or {}).get('auditFailed'):
        return 'voice-audit-failed'
    return 'complete'


def v6_production():
    pointer = json.loads(FITNESS_PRODUCTION.read_text('utf-8'))
    if pointer.get('id') != 'v6':
        raise ValueError(f'V6 is not registered in {FITNESS_PRODUCTION}')
    renderer, profile = (REPO / pointer[name] for name in ('renderer', 'profile'))
    profile_bytes = profile.read_bytes()
    if json.loads(profile_bytes).get('id') != 'v6':
        raise ValueError(f'V6 profile ID mismatch in {profile}')
    return renderer, profile, {'id': 'v6', 'sha256': hashlib.sha256(profile_bytes).hexdigest()}


def check_resume_profile(path, expected, *, required=False):
    if required or path.exists():
        saved = json.loads(path.read_text('utf-8'))
        if not isinstance(saved, dict) or saved.get('profile') != expected:
            raise ValueError(f'{path} does not match the selected production profile')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--root', type=Path, required=True)
    ap.add_argument('--profile', default='default')
    ap.add_argument('--model')
    ap.add_argument('--recipes', nargs='+')
    ap.add_argument('--ids')
    ap.add_argument('--skins')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--no-voice', action='store_true', help='render packages only (skip definition + voice)')
    ap.add_argument('--heavy', action='store_true')
    ap.add_argument('--verify-size', type=int, help='small verification render (marks output sampled)')
    ap.add_argument('--verify-frames', help='e.g. 0,60,120; default all frames')
    args = ap.parse_args(argv)
    args.renderer = HERE / 'render-masters.mjs'
    args.compose_profile = args.profile
    args.resume_profile = None
    root = args.root.resolve()
    if args.profile == 'v6':
        if not args.recipes:
            ap.error('--profile v6 requires explicit --recipes')
        if args.model or args.skins:
            ap.error('--profile v6 selects a fixed model and skin')
        try:
            args.renderer, args.compose_profile, args.resume_profile = v6_production()
            index_path = root / 'index.json'
            if index_path.exists() and json.loads(index_path.read_text('utf-8')).get('profile') != args.profile:
                ap.error(f'{index_path} is from another production profile; select a new --root')
        except (OSError, KeyError, ValueError) as error:
            ap.error(str(error))
    HEAVY[0] = args.heavy
    args.recipes = args.recipes or DEFAULT_SETS
    items = collect(args.recipes)
    if args.profile == 'v6' and not items:
        ap.error('--recipes selected no action recipes')
    if args.ids:
        want = args.ids.split(',')
        missing = [w for w in want if w not in dict(items)]
        if missing:
            raise SystemExit('no recipe for: ' + ','.join(missing))
        items = [x for x in items if x[0] in want]
    log = root / 'production-log.jsonl'
    if not args.dry_run or args.profile != 'v6':
        root.mkdir(parents=True, exist_ok=True)
    print(json.dumps({'event': 'plan', 'actions': len(items), 'root': str(root)}), flush=True)
    results = []
    server = None
    if not args.dry_run:
        server = ensure_v6_dev_server() if args.profile == 'v6' else ensure_dev_server()
    try:
        return _run(args, root, items, log, results)
    finally:
        if server:
            server.terminate()


def _run(args, root, items, log, results):
    for aid, recipe in items:
        pkg = root / 'packages' / aid / 'package.json'
        masters = root / 'masters' / aid / 'layer-manifest.json'
        t0 = time.time()
        try:
            if args.resume_profile:
                check_resume_profile(masters, args.resume_profile)
                check_resume_profile(pkg, args.resume_profile)
            state = saved_action_state(pkg.parent) if not args.no_voice and (pkg.parent / 'action.json').exists() else 'packaged' if pkg.exists() else 'mastered' if masters.exists() else 'todo'
            if state == 'complete' and not args.dry_run:
                results.append({'id': aid, 'state': 'complete', 'seconds': 0}); continue
            if args.dry_run:
                results.append({'id': aid, 'recipe': str(recipe.relative_to(REPO)), 'state': state}); continue
            if state == 'voice-audit-failed':
                row = {'id': aid, 'state': state, 'seconds': 0}
            else:
                if state == 'todo':
                    if (root / 'masters' / aid).exists():
                        raise RuntimeError(f'incomplete masters for {aid} (failure.json?); inspect, then move that folder away')
                    cmd = ['node', str(args.renderer), '--recipe', str(recipe), '--root', str(root)]
                    if not args.resume_profile:
                        cmd += ['--profile', args.profile]
                        if args.model: cmd += ['--model', args.model]
                        if args.skins: cmd += ['--skins', args.skins]
                    if args.verify_size: cmd += ['--size', str(args.verify_size)]
                    if args.verify_frames: cmd += ['--frames', args.verify_frames]
                    if args.heavy: cmd = ['/workspace/bin/heavy', '--'] + cmd
                    subprocess.run(cmd, check=True, cwd=REPO, env=VENV)
                    if args.resume_profile:
                        check_resume_profile(masters, args.resume_profile, required=True)
                if state != 'packaged':
                    cmd = [sys.executable, str(HERE / 'compose.py'), '--root', str(root), '--id', aid, '--profile', str(args.compose_profile)]
                    if args.verify_size or args.verify_frames: cmd += ['--allow-partial', '--sizes-from-masters']
                    subprocess.run(cmd, check=True, cwd=REPO, env=VENV)
                    if args.resume_profile:
                        check_resume_profile(pkg, args.resume_profile, required=True)
                row = {'id': aid, 'state': 'packaged', 'seconds': round(time.time() - t0, 1)}
                # definition + voice: derived from the action text, the masters' timing and the pinned voice standard
                if not args.no_voice:
                    pdir = root / 'packages' / aid
                    if not (T.TEXT_DIR / f'{aid}.json').exists():
                        row['state'] = 'needs-text'
                    else:
                        if not (pdir / 'definition.json').exists():
                            subprocess.run([sys.executable, str(HERE / 'definition.py'), '--root', str(root), '--id', aid], check=True, cwd=REPO, env=VENV)
                        if not (pdir / 'voice-manifest.json').exists():
                            if not (root / 'voice/common/manifest.json').exists():
                                subprocess.run(heavy([sys.executable, str(HERE / 'voice.py'), '--root', str(root), '--common']), check=True, cwd=REPO, env=VENV)
                            subprocess.run(heavy([sys.executable, str(HERE / 'voice.py'), '--root', str(root), '--id', aid]), check=True, cwd=REPO, env=VENV)
                        v = json.loads((pdir / 'voice-manifest.json').read_text('utf-8'))
                        bundle(root, aid)
                        row['state'] = 'complete' if v['status'] == 'technical-passed' else 'voice-audit-failed'
                        row['seconds'] = round(time.time() - t0, 1)
        except Exception as e:  # keep going; the log says what failed
            row = {'id': aid, 'state': 'failed', 'error': str(e)[:500]}
        results.append(row)
        if args.dry_run:
            continue
        with log.open('a') as fh:
            fh.write(json.dumps({**row, 'at': time.strftime('%Y-%m-%dT%H:%M:%S%z')}) + '\n')
        print(json.dumps(row), flush=True)
    index = {'format': 'pose-hub-package-index@1', 'profile': args.profile, 'actions': []}
    for aid, _ in collect(args.recipes):
        pkg = root / 'packages' / aid / 'package.json'
        if pkg.exists():
            try:
                p = json.loads(pkg.read_text('utf-8'))
                if args.resume_profile:
                    if p.get('profile') != args.resume_profile:
                        continue
                    check_resume_profile(root / 'masters' / aid / 'layer-manifest.json', args.resume_profile)
                row = {'id': aid, 'package': f'packages/{aid}/package.json', 'skins': list(p['skins']), 'flags': p['flags']}
            except (OSError, ValueError, KeyError, TypeError):
                continue  # a broken package must not prevent indexing the other actions
            if (pkg.parent / 'action.json').exists(): row['action'] = f'packages/{aid}/action.json'
            index['actions'].append(row)
    if not args.dry_run:
        (root / 'index.json').write_text(json.dumps(index, indent=2, ensure_ascii=False) + '\n')
    summary = {}
    for r in results:
        summary[r['state']] = summary.get(r['state'], 0) + 1
    print(json.dumps({'event': 'summary', **summary, 'indexed': len(index['actions'])}), flush=True)
    return 1 if any(summary.get(state) for state in ('failed', 'needs-text', 'voice-audit-failed')) else 0


if __name__ == '__main__':
    sys.exit(main())
