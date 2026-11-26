#!/usr/bin/env python3
"""手指朝外变体 2 个新 id 的语音（r2-v29 用）。合成部分照抄 tools/flare-warmup-r2/publish/voice_warmup.py（r2-v27，codex/flare-warmup-r2-publish
b6edf92f）：tools/action-package-v3/voice.py 的 Edge TTS + HipLab 处理与审核，审核不过自动换输入重试。区别：
  - 文字取本分支 catalog/production/fingers-out-r1/text/<id>.json（按 HEAD blob 原字节）；名单 = tools/fingers-out-r1/actions.json 的 "actions"；
  - **沿用**：每一句（name、primaryCue、phase.start/peak/end、voiceGuide 自写句，中英）先跟线上 r2-v28 里原动作（baseId）同 clipId、同语言的语音比文字：
    文字逐字相同 → 从公网下载原动作那段 m4a（字节数 / SHA-256 必须 = r2-v28 目录记录），原字节放进本动作目录（上传时换成 r2-v29 新键），并照常再跑一遍 HipLab 审核；
    文字不同 → 用 Edge TTS 重合成（同 r2-v27）。
    本批预期重合成 6 段：两个变体的 name 中英（名称多了「（手指朝外）」/「(Fingers Out)」）+ t-reverse-plank-hold-fingers-out 的 g.set.2 中英
    （「手肘伸直，手指朝两侧外」/ "Elbows straight, fingers out to the sides"）；其余 24 段沿用原字节。
  - 文字规则按原动作的 reviewStatus 核（变体的 reviewStatus 是 draft-copied-from-…，text.py 不认识；规则与原动作相同）。
  - 相位时间点取正式渲染母帧 <render-root>/masters/<id>/layer-manifest.json；共用词不合成（r2-v29 沿用 r2-v28 的 voiceCommon）。

    python tools/fingers-out-r1/publish/voice_fingers_out.py --render-root <正式渲染目录> --out <语音目录> [--ids a,b]
    python tools/fingers-out-r1/publish/voice_fingers_out.py --check-only      # 不联网、不写文件：核文字 + 列出沿用 / 重合成

每个动作写 <out>/packages/<id>/definition.json、voice-manifest.json（name、primaryCue、phase.* 中英）、voice-guide-manifest.json（voiceGuide 自写句中英，
clipId g.<set|rem|step>.<i>）和 voice/<lang>/<clip>.m4a。可续跑：两份清单都在的动作跳过；TTS 原始音频按文本缓存在 <out>/voice-cache，下载的原字节缓存在
<out>/reuse-cache。最后一行打印 JSON 汇总；有动作失败或审核不过时退出码 3（其余照常完成），参数/环境/文字问题退出码 1。
"""
from __future__ import annotations
import argparse, hashlib, http.client, json, os, sys, time, traceback, urllib.error, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
TEXT_REL = 'catalog/production/fingers-out-r1/text'
TEXT_DIR = REPO / TEXT_REL
PLAN_REL = 'tools/fingers-out-r1/actions.json'
BASE_CATALOG = HERE / 'base-r2-v28' / 'catalog.json'
BASE_SHA = '5e472856c7eef40fa9cb5b28dff8bac58df7648b2321a47285bff4551d888ef0'   # 线上 pack/r2-v28/catalog.json
BASE_PACK = 'r2-v28'
sys.path.insert(0, str(HERE))
import gitbytes  # noqa: E402
sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
import text as T  # noqa: E402
T.TEXT_DIR = TEXT_DIR
SECTIONS = (('set', 'set'), ('reminders', 'rem'), ('steps', 'step'))
BASE_CLIPS = ('name', 'primaryCue', 'phase.start', 'phase.peak', 'phase.end')
LANGS = ('zh', 'en')
ROLES = {'name': 'intro', 'primaryCue': 'intro', 'phase.start': 'phase', 'phase.peak': 'phase', 'phase.end': 'phase'}
NEXT = {'phase.start': ('start', 'peak'), 'phase.peak': ('peak', 'end'), 'phase.end': ('end', None)}
EXPECT_RESYNTH = {'h-tabletop-fingers-out': {'zh/name', 'en/name'},
                  't-reverse-plank-hold-fingers-out': {'zh/name', 'en/name', 'zh/g.set.2', 'en/g.set.2'}}
TTS_INPUT = {('en', 'Breathe'): 'Breathe\u2026'}
BACKOFF = (2, 4, 8, 16, 32, 60)
UA = 'posehub-voice-fingers-out'   # Cloudflare 拦 Python 默认 UA（403）


def sha_b(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def jb(rel: str):
    try: return json.loads(gitbytes.blob(rel).decode('utf-8'))
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def guide_lines(g: dict):
    """自写句子 -> (clipId, {zh, en})；带 key 的是共用词。clipId 规则与 build_r2_v29.voice_guide 相同。"""
    for sec, short in SECTIONS:
        for i, x in enumerate(g.get(sec) or []):
            if isinstance(x, dict) and 'zh' in x and 'en' in x and 'key' not in x:
                yield f'g.{short}.{i}', x


def load_base():
    b = gitbytes.blob(str(BASE_CATALOG))
    if sha_b(b) != BASE_SHA: raise SystemExit('base-r2-v28/catalog.json 不是线上 r2-v28')
    c = json.loads(b.decode('utf-8'))
    return c, {x['id']: x for x in c['actions']}


def plan():
    return jb(PLAN_REL)['actions']


def load_text(p: dict) -> dict:
    """变体文字稿（HEAD blob），按原动作的 reviewStatus 走 text.py 规则。"""
    aid = p['id']
    t = jb(f'{TEXT_REL}/{aid}.json')
    bt = jb(p['baseText'])
    if t.get('id') != aid: raise ValueError(f'{aid}: 文字稿 id 不符')
    errs = T.validate(dict(t, reviewStatus=bt['reviewStatus']), aid)
    if errs: raise ValueError(f'{aid}: ' + '; '.join(errs))
    return t


def lines_for(t: dict):
    """[(clip, lang, text, role)]，基础 5 句 + 自写句。"""
    prim = next(c['text'] for c in t['cues'] if c['primary'])
    vs = {'name': t['name'], 'primaryCue': prim, **{f'phase.{k}': t['phases'][k] for k in ('start', 'peak', 'end')}}
    out = []
    for lang in LANGS:
        for c in BASE_CLIPS: out.append((c, lang, vs[c][lang], ROLES[c]))
        for c, x in guide_lines(t['voiceGuide']): out.append((c, lang, x[lang], 'guide'))
    return out


def classify(p, t, base_by_id):
    """每句：('reuse', 原 voice file) 或 ('synth', None)。"""
    bf = {(f['language'], f['clipId']): f for f in (base_by_id[p['baseId']].get('voice') or {}).get('files', [])}
    res = []
    for clip, lang, text, role in lines_for(t):
        f = bf.get((lang, clip))
        res.append((clip, lang, text, role, ('reuse', f) if f is not None and f['text'] == text else ('synth', None)))
    return res


def fetch(url: str) -> bytes:
    last = None
    for wait in (0,) + BACKOFF:
        if wait: time.sleep(wait)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Cache-Control': 'no-cache'}), timeout=120) as r:
                body = r.read(); cl = r.headers.get('Content-Length')
                if cl is not None and cl.isdigit() and int(cl) != len(body): raise http.client.IncompleteRead(body, int(cl) - len(body))
                return body
        except urllib.error.HTTPError as e:
            last = f'HTTP {e.code}'
            if e.code != 429 and e.code < 500: break
        except Exception as e:  # IncompleteRead / 连接被重置 / 超时
            last = f'{type(e).__name__}: {e}'[:300]
    raise RuntimeError(f'下载失败 {url} {last}')


def check(ids=None):
    base_cat, base_by_id = load_base()
    problems, rows = [], {}
    for p in plan():
        if ids and p['id'] not in ids: continue
        try: t = load_text(p)
        except Exception as e: problems.append(str(e)); continue
        if p['baseId'] not in base_by_id: problems.append(f"{p['id']}: 原动作 {p['baseId']} 不在 {BASE_PACK}"); continue
        cl = classify(p, t, base_by_id)
        syn = {f'{lang}/{clip}' for clip, lang, _, _, (k, _) in cl if k == 'synth'}
        if syn != EXPECT_RESYNTH[p['id']]: problems.append(f"{p['id']}: 要重合成 {sorted(syn)} ≠ 预期 {sorted(EXPECT_RESYNTH[p['id']])}")
        rows[p['id']] = {'clips': len(cl), 'reuse': len(cl) - len(syn), 'synth': sorted(syn)}
    return problems, rows, base_by_id


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--render-root', type=Path); ap.add_argument('--out', type=Path); ap.add_argument('--ids'); ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args(argv)
    all_ids = [p['id'] for p in plan()]
    ids = a.ids.split(',') if a.ids else all_ids
    bad = sorted(set(ids) - set(all_ids))
    if bad: print(json.dumps({'error': f'不在手指朝外变体名单: {bad}'}, ensure_ascii=False)); return 1
    problems, rows, base_by_id = check(set(ids))
    summ = {'checkProblems': problems, 'actions': len(rows), 'clips': sum(r['clips'] for r in rows.values()),
            'reuse': sum(r['reuse'] for r in rows.values()), 'synth': sum(len(r['synth']) for r in rows.values()),
            'synthList': {k: r['synth'] for k, r in rows.items()}}
    if problems or a.check_only:
        print(json.dumps(summ, ensure_ascii=False)); return 1 if problems else 0
    if not (a.render_root and a.out):
        print(json.dumps({'error': '需要 --render-root 和 --out'}, ensure_ascii=False)); return 1

    import definition as D  # noqa: E402
    import voice as V  # noqa: E402
    A = V.A
    texts = {p['id']: load_text(p) for p in plan() if p['id'] in ids}
    T.load = lambda aid: texts[aid]   # definition.build 用（规则已按原动作 reviewStatus 核过）
    _orig = V.make_clip

    def variants(text, lang):
        t = text.rstrip()
        out = [t + ('。' if lang == 'zh' else '.'), t + '…']
        if lang == 'en' and t[:1].islower(): out.insert(0, t[:1].upper() + t[1:])
        return [v for v in out if v != text]

    def make_clip(root, text, lang, dest):
        tried = [TTS_INPUT.get((lang, text), text)] + variants(text, lang)
        c = None
        for n, t2 in enumerate(tried):
            if n: Path(dest).unlink(missing_ok=True)
            c = _orig(root, t2, lang, dest)
            if t2 != text:
                c['text'] = text; c['provenance']['ttsInput'] = t2
            if c['audit']['status'] == 'passed': break
        if len(tried) > 1 and c['provenance'].get('ttsInput'):
            c['provenance']['ttsRetries'] = tried.index(c['provenance']['ttsInput'])
        return c

    def reuse_clip(root, f, text, lang, dest):
        cache = root / 'reuse-cache' / f"{f['sha256']}.m4a"
        if not (cache.exists() and sha_b(cache.read_bytes()) == f['sha256']):
            b = fetch(f['downloadUrl'])
            if len(b) != f['bytes'] or sha_b(b) != f['sha256']:
                raise RuntimeError(f"原语音 {f['path']} 线上字节 {len(b)}/{sha_b(b)[:12]} ≠ {BASE_PACK} 目录 {f['bytes']}/{f['sha256'][:12]}")
            cache.parent.mkdir(parents=True, exist_ok=True); cache.write_bytes(b)
        b = cache.read_bytes()
        if dest.exists() and dest.read_bytes() != b: raise RuntimeError(f'{dest} 已存在且不是原字节（不覆盖）')
        dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(b)
        dur = len(A.decode(dest)) / A.SR
        au = A.audit_clip(dest, text, lang, round(dur * 1000))
        return {'text': text, 'ref': {'path': str(dest.relative_to(root)).replace('\\', '/'), 'sha256': f['sha256'], 'bytes': len(b),
                                      'durationSeconds': f['durationSeconds'], 'measuredSeconds': round(dur, 6)},
                'provenance': {'reusedFrom': {'pack': BASE_PACK, 'path': f['path'], 'sha256': f['sha256'], 'downloadUrl': f['downloadUrl']}},
                'audit': {'status': 'failed' if au['fails'] else 'passed', 'fails': au['fails'], 'lufs': au.get('lufs'),
                          'truePeak': au.get('true_peak'), 'leadMs': au.get('lead_ms'), 'tailMs': au.get('tail_ms')}}

    rr, out = a.render_root.resolve(), a.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    log = open(out / 'voice-fingers-out.log', 'a', encoding='utf-8')

    def L(s):
        line = f'{time.strftime("%Y-%m-%d %H:%M:%S")} {s}'
        print(line, flush=True); log.write(line + '\n'); log.flush()

    res = {'format': 'fingers-out-r1-voice-run@1', 'out': str(out), 'renderRoot': str(rr), 'done': [], 'skipped': [], 'failed': {}, 'auditFailed': {},
           'reused': 0, 'synthesized': 0}
    pl = {p['id']: p for p in plan()}
    for n, aid in enumerate(ids, 1):
        pdir = out / 'packages' / aid
        if (pdir / 'voice-manifest.json').exists() and (pdir / 'voice-guide-manifest.json').exists():
            res['skipped'].append(aid); continue
        try:
            if not (rr / 'masters' / aid / 'layer-manifest.json').exists():
                raise RuntimeError(f'缺正式母帧清单 masters/{aid}/layer-manifest.json')
            V.write_once(pdir / 'definition.json', D.build(rr, aid))
            d = json.loads((pdir / 'definition.json').read_text('utf-8'))
            cues = d['rhythm']['cuePoints']
            t = texts[aid]
            tsha = gitbytes.blob_sha(f'{TEXT_REL}/{aid}.json')
            vm = {'format': 'pose-hub-voice@3', 'actionId': aid, 'definitionSha256': sha_b((pdir / 'definition.json').read_bytes()),
                  'standard': V.STANDARD, 'voiceProfile': V.PROFILES, 'common': f'{BASE_PACK} voiceCommon (unchanged)',
                  'contentReview': 'pending', 'manualListening': 'pending', 'cuePoints': cues, 'lines': {lang: {} for lang in LANGS}}
            gm = {'format': 'pose-hub-voice-guide-clips@1', 'actionId': aid, 'text': {'path': f'{TEXT_REL}/{aid}.json', 'sha256': tsha},
                  'standard': V.STANDARD, 'voiceProfile': V.PROFILES, 'lines': {lang: {} for lang in LANGS}}
            g = {cid: x for cid, x in guide_lines(t['voiceGuide'])}
            for clip, lang, text, role, (kind, f) in classify(pl[aid], t, base_by_id):
                dest = pdir / 'voice' / lang / f'{clip}.m4a'
                if kind == 'reuse':
                    c = reuse_clip(out, f, text, lang, dest); res['reused'] += 1
                else:
                    c = make_clip(out, text, lang, dest); res['synthesized'] += 1
                c['role'] = role
                if role == 'guide':
                    c['guideRole'] = g[clip].get('role'); gm['lines'][lang][clip] = c
                else:
                    if clip in NEXT:
                        s0, s1 = NEXT[clip]
                        gap = (cues[s1] if s1 else d['rhythm']['durationSeconds']) - cues[s0]
                        c['schedule'] = {'at': cues[s0], 'gapSeconds': round(gap, 3),
                                         'fit': 'fits' if c['ref']['durationSeconds'] <= gap else 'schedule-early'}
                    vm['lines'][lang][clip] = c
            for m in (vm, gm):
                cl = [c for l in m['lines'].values() for c in l.values()]
                m['summary'] = {'clips': len(cl), 'auditFailed': [c['ref']['path'] for c in cl if c['audit']['status'] != 'passed'],
                                'reused': sum(1 for c in cl if 'reusedFrom' in c['provenance'])}
                m['status'] = 'technical-passed' if not m['summary']['auditFailed'] else 'technical-failed'
            V.write_once(pdir / 'voice-manifest.json', vm)
            V.write_once(pdir / 'voice-guide-manifest.json', gm)
            bad = vm['summary']['auditFailed'] + gm['summary']['auditFailed']
            res['done'].append(aid)
            if bad: res['auditFailed'][aid] = bad
            L(f'[{n}/{len(ids)}] {aid} ok clips={vm["summary"]["clips"] + gm["summary"]["clips"]} '
              f'reused={vm["summary"]["reused"] + gm["summary"]["reused"]} auditFailed={len(bad)}')
        except Exception as e:  # 一个动作失败不影响其余
            res['failed'][aid] = f'{type(e).__name__}: {e}'
            L(f'[{n}/{len(ids)}] {aid} FAILED {e}\n{traceback.format_exc()}')
    ok = len(res['done']) + len(res['skipped'])
    res['report'] = (f'手指朝外变体语音 {ok}/{len(ids)} 个动作完成（本次沿用原字节 {res["reused"]} 段、重合成 {res["synthesized"]} 段），'
                     f'失败 {len(res["failed"])} 个，审核不过 {sum(len(v) for v in res["auditFailed"].values())} 条')
    (out / 'voice-fingers-out-result.json').write_text(json.dumps(res, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(json.dumps(res, ensure_ascii=False))
    return 3 if res['failed'] or res['auditFailed'] else 0


if __name__ == '__main__':
    sys.exit(main())
