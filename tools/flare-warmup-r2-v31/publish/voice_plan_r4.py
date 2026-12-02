#!/usr/bin/env python3
"""Flare 计划口播 flare-plan-voice-r4 = 线上 flare-plan-voice-r3（181 条，sha 9c0ede5d…）原样 + 练前热身 4 个新项各 1 条（flare-plans-r5 第 22–25 项）。
依据：开哥 2026-11-28 23:37「全部弄好，新动作口播都做好」；渲染机合成已放行。

合成、处理、审核**直接调用** tools/flare-plan-voice-r1/voice_plan.py 的 build（与 r1 / r2 / r3 计划口播同一流程：tools/action-package-v3/voice.py 的
Edge TTS zh-CN-XiaoxiaoNeural +6%、HipLab 处理 AAC 44.1 kHz 单声道 64 kbps、-16 LUFS、真峰值 ≤ -1 dBTP；审核不过换输入重试；可懂度 2.5–8.5 字/秒），
只把它的 VERSION / PREFIX 换成 flare-plan-voice-r4。不改 voice_plan.py。
新句子 = tools/flare-warmup-r2-v31/publish/plans-r5-fields.json 的 newItems[].voiceCue，文件名 = voiceKey（与 r3 同一路径规则
assets/flutter_assets/assets/trainer_voice/_common/voice/zh/<voiceKey>.m4a）。口播只讲怎么做对，不数拍、不喊节奏：
voiceCue 过 tools/action-package-v3/text.py 的节拍词表（voice-no-tempo-r1），命中就拒绝。

    python tools/flare-warmup-r2-v31/publish/voice_plan_r4.py --work <工作目录> [--check-only]

--check-only：只读清单与 r3 原字节（不联网、不写文件），打印 {"checkProblems": [], "newLines": 4, "baseLines": 181, "count": 185}。
build（可续跑：TTS 原始音频缓存在 <work>/synth/voice-cache，成品已存在就不重做）写：
  <work>/synth/                 voice_plan.py build 的工作目录（clips/、plan-voice-manifest.json = 只含 4 条新句的中间清单、voice-plan.log …）
  <work>/source-manifest.json   本次合成的输入（4 条 file + text）
  <work>/manifest.json          flare-plan-voice-r4 完整清单 = r3 的 lines 逐条原样（含 objectKey 仍指向 r1 / r2 / r3 前缀）+ 4 条新 lines（objectKey 在 r4 前缀），
                                count 185；上传键 pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json
  <work>/result.json            汇总（最后一行同内容）
新录音的上传键 pack/r2-v1/plan-voice/flare-plan-voice-r4/<file>；**上传清单不在这里**：build_r2_v31.py --plan-voice <work> 把 4 段录音 + manifest.json
并进 r2-v31 的 plan.json（与成片 / 语音 / plans / 目录一起按顺序上传），plans r5 的 voice_manifest 指向这份 manifest.json。
退出码：0 通过；1 清单 / 参数 / 文字问题；3 合成失败或审核不过（不写 manifest.json，原命令重跑一次）。
测试：环境变量 W31_FAKE_TTS=1 时用正弦波假录音代替 Edge TTS（只给 test_publish.py 用，产物不能上传）。
"""
from __future__ import annotations
import argparse, copy, hashlib, json, os, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(REPO / 'tools/flare-plan-voice-r1'))
sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
import gitbytes  # noqa: E402

VERSION, BASE_VERSION = 'flare-plan-voice-r4', 'flare-plan-voice-r3'
PREFIX = f'pack/r2-v1/plan-voice/{VERSION}/'
BASE_REL = 'tools/flare-warmup-r2-v31/publish/base-plans-r4/flare-plan-voice-r3.manifest.json'
BASE_SHA = '9c0ede5d98d55a50da426869b0d0eebc38dd9d63340591f1988fd9811c8283a8'   # 线上 flare-plan-voice-r3/manifest.json（187,154 B）
FIELDS_REL = 'tools/flare-warmup-r2-v31/publish/plans-r5-fields.json'
FILE_DIR = 'assets/flutter_assets/assets/trainer_voice/_common/voice/zh/'
KEY_PREFIX = 'supplemental.general-warmup-r3.'
N_BASE, N_NEW = 181, 4


def sha(b: bytes) -> str: return hashlib.sha256(b).hexdigest()
def dump(o) -> bytes: return (json.dumps(o, ensure_ascii=False, indent=1) + '\n').encode()
def key_of(file: str) -> str: return file.split('/')[-1][:-4]


def inputs():
    """(r3 manifest dict, r3 原字节, 新句 [{file, text, drill, voiceKey}], problems)。全部按 HEAD 的 git blob 取。"""
    import text as T
    probs = []
    braw = gitbytes.blob(BASE_REL)
    if sha(braw) != BASE_SHA: raise SystemExit(json.dumps({'error': 'base-plans-r4/flare-plan-voice-r3.manifest.json 不是线上 r3 原字节'}, ensure_ascii=False))
    base = json.loads(braw)
    if (base.get('format'), base.get('version'), base.get('count'), len(base.get('lines') or [])) != ('pose-hub-plan-voice@1', BASE_VERSION, N_BASE, N_BASE):
        probs.append('r3 清单头不对')
    have = {key_of(l['file']) for l in base['lines']}
    F = json.loads(gitbytes.blob(FIELDS_REL).decode('utf-8'))
    new = []
    for n in F['newItems']:
        d, vk, cue = n['drill'], n.get('voiceKey'), (n.get('voiceCue') or '').strip()
        if vk != KEY_PREFIX + d: probs.append(f'{d}: voiceKey {vk} ≠ {KEY_PREFIX + d}')
        if not cue: probs.append(f'{d}: 没有 voiceCue'); continue
        if cue != n['voiceCue']: probs.append(f'{d}: voiceCue 首尾有空白')
        hit = T.tempo_hits(cue, '')
        if hit: probs.append(f'{d}: voiceCue 命中节拍词 {hit}（voice-no-tempo-r1）')
        if any(ch.isdigit() for ch in cue): probs.append(f'{d}: voiceCue 含阿拉伯数字（口播不报数）')
        if vk in have or any(k.startswith(vk + '.') or vk.startswith(k + '.') for k in have): probs.append(f'{d}: voiceKey {vk} 撞上 r3 已有口播')
        new.append({'file': FILE_DIR + vk + '.m4a', 'text': cue, 'drill': d, 'voiceKey': vk})
    if len(new) != N_NEW: probs.append(f'新句 {len(new)} ≠ {N_NEW}')
    if len({x['voiceKey'] for x in new}) != len(new): probs.append('新句 voiceKey 重复')
    return base, braw, new, probs


def fake_voice_module(base):
    """W31_FAKE_TTS=1：给 voice_plan 一个假的 voice 模块（正弦波 m4a，审核按通过记，provenance 带 fixture 标记），只给自测用。"""
    import types
    m = types.ModuleType('voice')
    m.PROFILES = {'zh': dict(base['voiceProfile'])}
    m.STANDARD = dict(base['standard'])

    def make_clip(root, text, lang, dest):
        dest = Path(dest); dest.parent.mkdir(parents=True, exist_ok=True)
        dur = round(len(text) / 4.5, 3)
        if not dest.exists():
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'sine=f={300 + len(text) * 7}:d={dur}', '-ac', '1', '-ar', '44100',
                            '-c:a', 'aac', '-b:a', '64k', str(dest)], check=True)
        b = dest.read_bytes()
        return {'text': text, 'ref': {'path': str(dest), 'sha256': sha(b), 'bytes': len(b), 'durationSeconds': dur + 0.1},
                'provenance': {**base['voiceProfile'], 'rawSha256': sha(text.encode()), 'ttsFingerprint': sha(b'fake|' + text.encode()), 'fixture': 'W31_FAKE_TTS'},
                'audit': {'status': 'passed', 'fails': [], 'lufs': -16.0, 'truePeak': -2.0, 'leadMs': 40, 'tailMs': 60}}
    m.make_clip = make_clip
    return m


def merge(base, new_lines):
    man = {k: copy.deepcopy(v) for k, v in base.items() if k not in ('lines', 'count')}
    man.update({'version': VERSION, 'objectPrefix': PREFIX, 'baseManifest': {'version': BASE_VERSION, 'sha256': BASE_SHA, 'lines': N_BASE}})
    man['count'] = N_BASE + len(new_lines)
    man['lines'] = copy.deepcopy(base['lines']) + new_lines
    return man


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--work', type=Path); ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args(argv)
    os.chdir(REPO)
    base, braw, new, probs = inputs()
    if probs or a.check_only:
        print(json.dumps({'checkProblems': probs, 'newLines': len(new), 'baseLines': len(base['lines']), 'count': len(base['lines']) + len(new),
                          'texts': {x['voiceKey']: x['text'] for x in new}}, ensure_ascii=False))
        return 1 if probs else 0
    if not a.work: print(json.dumps({'error': '需要 --work'}, ensure_ascii=False)); return 1
    work = a.work.resolve(); syn = work / 'synth'; syn.mkdir(parents=True, exist_ok=True)
    if (work / 'manifest.json').exists() and os.environ.get('W31_PV_ALLOW_REBUILD') != '1':
        old = json.loads((work / 'manifest.json').read_text('utf-8'))
        # 续跑：已有完整清单就只核对、不重写（manifest.json 可能已上传）
        ok = [l['text'] for l in old['lines'][N_BASE:]] == [x['text'] for x in new] and old['lines'][:N_BASE] == base['lines']
        res = {'ok': ok, 'resumed': True, 'manifest': str(work / 'manifest.json'), 'manifestSha256': sha((work / 'manifest.json').read_bytes()),
               'manifestBytes': (work / 'manifest.json').stat().st_size, 'count': old.get('count')}
        if not ok: res['error'] = 'manifest.json 已存在但内容与本分支新句 / r3 不一致：停下回报，不覆盖'
        print(json.dumps(res, ensure_ascii=False)); return 0 if ok else 1
    src = [{'file': x['file'], 'text': x['text'], 'lang': 'zh'} for x in new]
    sp = work / 'source-manifest.json'
    sb = dump({'format': 'flare-plan-voice-source@1', 'version': VERSION, 'base': {'version': BASE_VERSION, 'sha256': BASE_SHA}, 'items': src})
    if sp.exists() and sp.read_bytes() != sb: print(json.dumps({'error': f'{sp} 已存在且与本次不同（文字改过？）：换一个 --work，旧目录不删'}, ensure_ascii=False)); return 1
    sp.write_bytes(sb)
    if os.environ.get('W31_FAKE_TTS') == '1': sys.modules['voice'] = fake_voice_module(base)
    import voice_plan as VP
    VP.VERSION, VP.PREFIX = VERSION, PREFIX
    rc = VP.build(argparse.Namespace(manifest=sp, work=syn, out=syn / 'out', check_only=False))
    # voice_plan.py 自己的 plan.json 只含 4 条新句的中间清单，不能拿来上传：删掉，免得被误用（上传清单由 build_r2_v31.py 生成）
    (syn / 'plan.json').unlink(missing_ok=True)
    mid = json.loads((syn / 'plan-voice-manifest.json').read_text('utf-8'))
    res = {'format': 'flare-plan-voice-r4-run@1', 'version': VERSION, 'synthExit': rc, 'newLines': len(mid['lines'])}
    probs = []
    if rc != 0: probs.append(f'voice_plan build 退出码 {rc}（见 {syn / "voice-plan-result.json"}）')
    if [l['file'] for l in mid['lines']] != [x['file'] for x in new]: probs.append('合成结果缺句或顺序不对')
    for l, x in zip(mid['lines'], new):
        if l['text'] != x['text']: probs.append(f'{x["voiceKey"]}: 文字不符')
        if l['objectKey'] != PREFIX + x['file']: probs.append(f'{x["voiceKey"]}: objectKey {l["objectKey"]}')
        if l['audit']['status'] != 'passed': probs.append(f'{x["voiceKey"]}: 审核不过 {l["audit"]["fails"]}')
        cp = syn / 'clips' / l['file']
        if not cp.is_file() or sha(cp.read_bytes()) != l['sha256'] or cp.stat().st_size != l['bytes']: probs.append(f'{x["voiceKey"]}: 成品与清单不符')
    if mid.get('voiceProfile') != base['voiceProfile']: probs.append(f'voiceProfile {mid.get("voiceProfile")} ≠ r3 {base["voiceProfile"]}')
    if mid.get('standard') != base['standard']: probs.append(f'standard {mid.get("standard")} ≠ r3 {base["standard"]}')
    if probs:
        res.update({'ok': False, 'problems': probs}); (work / 'result.json').write_bytes(dump(res))
        print(json.dumps(res, ensure_ascii=False)); return 3
    man = merge(base, mid['lines'])
    man['sourceManifestSha256'] = sha(sb)
    mb = dump(man)
    (work / 'manifest.json').write_bytes(mb)
    res.update({'ok': True, 'manifest': str(work / 'manifest.json'), 'manifestSha256': sha(mb), 'manifestBytes': len(mb), 'count': man['count'],
                'objectPrefix': PREFIX, 'clips': [{'voiceKey': x['voiceKey'], 'text': x['text'], 'bytes': l['bytes'], 'sha256': l['sha256'],
                                                    'durationSeconds': l['durationSeconds'], 'charsPerSecond': l['audit'].get('charsPerSecond')}
                                                   for l, x in zip(mid['lines'], new)]})
    (work / 'result.json').write_bytes(dump(res))
    print(json.dumps(res, ensure_ascii=False)); return 0


if __name__ == '__main__':
    sys.exit(main())
