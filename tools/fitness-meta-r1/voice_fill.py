#!/usr/bin/env python3
"""fitness-meta-r1: definition.json + base and guide voice for actions straight from v3-text + spec + recipe.

    PYTHONPATH=/workspace/work/pylib python3 tools/fitness-meta-r1/voice_fill.py --out /workspace/work/meta-r1-out \
        --ids h-reverse-lunge-knee-drive,h-db-farmer-walk,h-db-arnold-press [--check-only]

Same pipeline and output format as tools/app-pack/voice_fill_r2_v42.py / v43: cue points from the spec pulse track
(spec_pulse.mjs, no masters needed), define() and produce() reused unchanged from v42, voice.py engine
(zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%, raw TTS cached in <out>/voice-cache). The v42/v43 drivers read
their action rows from a built r2-v4x catalog; here the row is assembled from the recipe found under
catalog/production/*/recipes/<id>.json. Network errors: each clip is tried 3 times (v42 encode_retry). Runs serially.
"""
import argparse, glob, hashlib, json, subprocess, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tools/app-pack'))
sys.path.insert(0, '/workspace/work/pylib')
import voice_fill_r2_v42 as base  # noqa: E402

VOICE, TEXT = base.voice_layer, base.text_layer


def recipe_for(aid):
    hits = sorted(glob.glob(str(REPO / f'catalog/production/*/recipes/{aid}.json')))
    if len(hits) != 1:
        raise ValueError(f'{aid}: expected exactly one recipe, found {hits}')
    path = Path(hits[0]).relative_to(REPO).as_posix()
    recipe = base.load(REPO / path)
    spec_lf = hashlib.sha256((REPO / recipe['spec']).read_bytes().replace(b'\r\n', b'\n')).hexdigest()
    if recipe['id'] != aid or spec_lf != recipe['specSha256Lf']:
        raise ValueError(f'{aid}: recipe id or LF spec pin differs')
    return path, recipe


def plan(ids, pulse_file=None):
    rows = [(aid, *recipe_for(aid)) for aid in ids]
    specs = [r['spec'] for _, _, r in rows]
    if pulse_file and Path(pulse_file).is_file():
        pulse = json.loads(Path(pulse_file).read_text())
    else:
        pulse = json.loads(subprocess.check_output(['node', str(REPO / 'tools/app-pack/spec_pulse.mjs'), '--specs', ','.join(specs), '--fps', '30'], cwd=REPO))
    out = []
    for aid, path, recipe in rows:
        text = TEXT.load(aid)   # raises on any text.py error
        if text['voiceGuide']['status'] != 'script-only' or any(p.get('cue') for p in (text['training'].get('phases') or [])):
            raise ValueError(f'{aid}: guide status or in-rep phase speech differs')
        timing = pulse[recipe['spec']]
        frames = len(timing['frames']) - 1
        tpath = REPO / 'catalog/production/v3-text' / f'{aid}.json'
        row = {'id': aid,
               'rhythm': {'durationSeconds': frames / timing['fps'], 'frames': frames, 'executionSource': {'sha256': VOICE.sha(tpath)}},
               'recipe': {'path': path, 'sha256': VOICE.sha(REPO / path)},
               'source': {'model': f"{recipe['model']['profile']}@{recipe['model']['version']} / v5-toon",
                          'spec': {'path': recipe['spec'], 'sha256': recipe['specSha256Lf']}}}
        out.append((row, text, base.define(row, text, timing)))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--ids', required=True)
    ap.add_argument('--pulse', help='precomputed spec_pulse.mjs output (optional)')
    ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args()
    planned = plan(a.ids.split(','), a.pulse)
    expected = 2 * sum(len(d['voiceScript']) + len(list(base.guide_lines(t['voiceGuide']))) for _, t, d in planned)
    print(json.dumps({'actions': len(planned), 'plannedClips': expected, 'tempoHits': len(TEXT.TEMPO_HITS)}), flush=True)
    if a.check_only:
        return 0
    root = a.out.resolve(); root.mkdir(parents=True, exist_ok=True)
    VOICE.make_clip = base.checked_clip
    done, failed = [], {}
    for entry in planned:
        aid = entry[0]['id']
        try:
            r = base.produce(root, *entry)
        except Exception as err:
            failed[aid] = f'{type(err).__name__}: {err}'; print(json.dumps({'id': aid, 'failed': failed[aid]}, ensure_ascii=False), flush=True)
        else:
            done.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
    report = {'plannedClips': expected, 'generatedClips': sum(r['clips'] for r in done), 'actionsCompleted': len(done),
              'failed': failed, 'manualListening': 'pending', 'actions': sorted(done, key=lambda r: r['id'])}
    (root / 'voice-run.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'actions'}, ensure_ascii=False), flush=True)
    return 1 if failed or report['generatedClips'] != expected else 0


if __name__ == '__main__':
    raise SystemExit(main())
