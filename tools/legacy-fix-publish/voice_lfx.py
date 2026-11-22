#!/usr/bin/env python3
"""旧动作修复 r1 发布（r2-v23）语音：只合成文字改过的句子。

合成与审核与 r2-v14/r2-v16/r2-v19…r2-v22 完全相同（tools/action-package-v3/voice.py 的 make_clip：免费 Edge TTS，HipLab 声线
zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，HipLab 处理与逐条审核；审核不过自动换输入重试，同 voice_flare2.py）。不需要任何付费服务或账号。

要合成哪些句子：对 tools/legacy-fix-publish/actions.json 的 textChanged 3 个动作（s-9090、s-butterfly、h-sumo-pry），
按文字稿 catalog/production/legacy-fix-r1/text/<id>.json 算出每一句（动作名、开组要领、三句相位、voiceGuide 自写句，中英），
与线上 r2-v22 目录（tools/legacy-fix-publish/base-r2-v22）同一 clipId 的文字比较：相同 → 不合成（发包沿用旧对象）；不同或没有 → 合成。
（规则与 build_r2_v23.py wanted_clips 相同。）开始前用 text.py 同一套规则核对文字稿（只放过旧动作修复的未审 reviewStatus），不过就退出码 1。

    python tools/legacy-fix-publish/voice_lfx.py --dry-run                 # 只核对 + 打印计划，不联网、不写文件
    python tools/legacy-fix-publish/voice_lfx.py --out <语音目录>

每个要合成的动作写 <out>/packages/<id>/voice/<lang>/<clip>.m4a 和 <out>/packages/<id>/voice-lfx-manifest.json。
可续跑：已有清单的动作跳过；TTS 原始音频按文本缓存在 <out>/voice-cache。
最后一行打印 JSON（ok、report）；有动作失败或审核不过退出码 3，参数/环境/文字问题退出码 1。
"""
from __future__ import annotations
import argparse, hashlib, json, sys, time, traceback
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TEXT_DIR = REPO / 'catalog/production/legacy-fix-r1/text'
BASE = HERE / 'base-r2-v22' / 'catalog.json'
sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
sys.path.insert(0, str(HERE))
import text as T  # noqa: E402
T.TEXT_DIR = TEXT_DIR
T.REVIEW = set(T.REVIEW) | {'unreviewed-legacy-fix-r1', 'user-selected-legacy-fix-r1'}
import build_r2_v23 as B  # noqa: E402  wanted_clips / voice_guide 同一份
import gitbytes  # noqa: E402
TTS_INPUT = {('en', 'Breathe'): 'Breathe\u2026'}   # 同 voice_flare2.py


def sha(p: Path) -> str:
    """文字稿 SHA = HEAD blob 原字节（Windows CRLF 检出与 LF 检出同值，= build 核对用的值、发布卡写的值）；工作区有未提交改动就报错。"""
    return gitbytes.blob_sha(p)


def plan():
    acts = json.loads((HERE / 'actions.json').read_text('utf-8'))['textChanged']
    base = {a['id']: a for a in json.loads(BASE.read_text('utf-8'))['actions']}
    problems, todo = [], {}
    for aid in acts:
        t = json.loads((TEXT_DIR / f'{aid}.json').read_text('utf-8'))
        problems += [f'{aid}: 文字稿不过 text.py 规则：{e}' for e in T.validate(t, aid)]
        want, _ = B.wanted_clips(t)
        have = {(f['clipId'], f['language']): f['text'] for f in base[aid]['voice']['files']}
        need = [(c, l, want[(c, l)]) for (c, l) in want if have.get((c, l)) != want[(c, l)]]
        if need: todo[aid] = need
    return problems, todo


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', type=Path)
    ap.add_argument('--dry-run', '--check-only', dest='dry', action='store_true')
    a = ap.parse_args(argv)
    problems, todo = plan()
    summary = {aid: [f'{l}/{c}' for c, l, _ in v] for aid, v in todo.items()}
    n = sum(len(v) for v in todo.values())
    if problems or a.dry:
        print(json.dumps({'ok': not problems, 'dryRun': a.dry, 'actions': list(todo), 'clips': n, 'plan': summary, 'checkProblems': problems,
                          'report': f'旧动作修复 r1 语音干跑：{len(todo)} 个动作 {n} 句要新合成' + (f'；文字稿问题 {len(problems)} 条，不能合成' if problems else '')},
                         ensure_ascii=False))
        return 1 if problems else 0
    if not a.out:
        print(json.dumps({'ok': False, 'error': '需要 --out'}, ensure_ascii=False)); return 1
    import voice as V  # noqa: E402  （HipLab 处理与审核；只在真合成时才导入）
    _orig = V.make_clip

    def variants(text, lang):
        t = text.rstrip()
        out = [t + ('。' if lang == 'zh' else '.'), t + '…']
        if lang == 'en' and t[:1].islower(): out.insert(0, t[:1].upper() + t[1:])
        return [v for v in out if v != text]

    def make_clip(root, text, lang, dest):   # = voice_flare2.py 的重试包装
        tried = [TTS_INPUT.get((lang, text), text)] + variants(text, lang)
        c = None
        for k, t2 in enumerate(tried):
            if k: Path(dest).unlink(missing_ok=True)
            c = _orig(root, t2, lang, dest)
            if t2 != text:
                c['text'] = text; c['provenance']['ttsInput'] = t2
            if c['audit']['status'] == 'passed': break
        if len(tried) > 1 and c['provenance'].get('ttsInput'):
            c['provenance']['ttsRetries'] = tried.index(c['provenance']['ttsInput'])
        return c

    out = a.out.resolve(); out.mkdir(parents=True, exist_ok=True)
    log = open(out / 'voice-lfx.log', 'a', encoding='utf-8')

    def L(s):
        line = f'{time.strftime("%Y-%m-%d %H:%M:%S")} {s}'
        print(line, flush=True); log.write(line + '\n'); log.flush()

    res = {'format': 'legacy-fix-publish-voice-run@1', 'out': str(out), 'done': [], 'skipped': [], 'failed': {}, 'auditFailed': {}, 'clips': 0}
    for k, (aid, need) in enumerate(todo.items(), 1):
        pdir = out / 'packages' / aid; mp = pdir / 'voice-lfx-manifest.json'
        if mp.exists():
            m = json.loads(mp.read_text('utf-8')); res['skipped'].append(aid); res['clips'] += m['summary']['clips']
            if m['summary']['auditFailed']: res['auditFailed'][aid] = m['summary']['auditFailed']
            continue
        try:
            tp = TEXT_DIR / f'{aid}.json'
            m = {'format': 'pose-hub-voice-resynth-clips@1', 'actionId': aid,
                 'text': {'path': f'catalog/production/legacy-fix-r1/text/{aid}.json', 'sha256': sha(tp)},
                 'standard': V.STANDARD, 'voiceProfile': V.PROFILES, 'lines': {l: {} for l in V.PROFILES}}
            for clip, lang, text in need:
                c = make_clip(out, text, lang, pdir / 'voice' / lang / f'{clip}.m4a')
                c['role'] = B.ROLES.get(clip, 'guide')
                m['lines'][lang][clip] = c
            cl = [c for l in m['lines'].values() for c in l.values()]
            m['summary'] = {'clips': len(cl), 'auditFailed': [c['ref']['path'] for c in cl if c['audit']['status'] != 'passed']}
            m['status'] = 'technical-passed' if not m['summary']['auditFailed'] else 'technical-failed'
            V.write_once(mp, m)
            res['done'].append(aid); res['clips'] += len(cl)
            if m['summary']['auditFailed']: res['auditFailed'][aid] = m['summary']['auditFailed']
            L(f'[{k}/{len(todo)}] {aid} ok clips={len(cl)} auditFailed={len(m["summary"]["auditFailed"])}')
        except Exception as e:  # 一个动作失败不影响其余
            res['failed'][aid] = f'{type(e).__name__}: {e}'
            L(f'[{k}/{len(todo)}] {aid} FAILED {e}\n{traceback.format_exc()}')
    ok = len(res['done']) + len(res['skipped'])
    res['ok'] = not res['failed'] and not res['auditFailed']
    res['report'] = (f'旧动作修复 r1 语音 {ok}/{len(todo)} 个动作完成，新合成 {res["clips"]} 句，失败 {len(res["failed"])} 个，'
                     f'审核不过 {sum(len(v) for v in res["auditFailed"].values())} 条')
    (out / 'voice-lfx-result.json').write_text(json.dumps(res, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(json.dumps(res, ensure_ascii=False))
    return 0 if res['ok'] else 3


if __name__ == '__main__':
    sys.exit(main())
