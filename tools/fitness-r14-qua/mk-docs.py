#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): writes catalog/production/fitness-r14-qua/{README.md,family.json} from actions.json statuses,
   notes.json (per-action how / self-check / skip text) and meta.json (cover frame, scenes, voice). Only sandbox-passing actions with a
   v3-text go into the family groups (tools/ai-tags/validate.py requires family newIds == recipes/ == local texts)."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
P = J('tools/fitness-r14-qua/actions.json')['actions']
N = J('tools/fitness-r14-qua/notes.json')
META = {m['id']: m for m in J('tools/fitness-r14-qua/meta.json')['actions']} if os.path.exists(os.path.join(ROOT, 'tools/fitness-r14-qua/meta.json')) else {}
done = [a for a in P if a['status'] == 'sandbox-passing' and os.path.exists(os.path.join(ROOT, 'catalog/production/v3-text/%s.json' % a['id']))]
ST = {'skipped-chair-floor': '**3 轮未过，跳过，不给第 4 轮**（mhgd 09:08 定）：R3 起落中段头入垫 −7.3 mm、臀 −2.6 mm，原因是头 / 肩高度目标与抬臀不同步（随 lift 线性插值）；后续若改管线（头 / 肩目标跟骨盆抬起同步）可重开', 'sandbox-passing': '**自检过，元数据全套**', 'skipped-three-rounds': '**3 轮未过，跳过**（0.80 档交审核）', 'skipped-dedupe': '**不收**：与 h-band-bent-over-row 同动作换器械，按去重规则不收（mhgd 定）', 'draft': '进行中', 'skipped-pipeline': '**跳过**：单手道具翻腕管线做不到（见下）', 'skipped-three-rounds-pinch': '**3 轮未过，跳过**（V5 肘夹未到 0.813，交审核）', 'skipped-halo': '**不收，跳过**（mhgd 08:05 定）：① V5 肘夹 0.780 低于已收最低先例（h-db-upright-row 0.800），且脑后段约 0.7 s 持续偏低、非单帧；② 哑铃从头顶上方绕，偏离真实贴耳绕头；③ 双手叠握、握把加长到 0.46 m 观感不真'}
rows = []
for a in P:
    if a['status'] == 'draft': continue   # batch 4: work in progress is not listed until it is committed
    i = a['id']; pre = 'catalog/production/fitness-r14-qua/previews/'
    sk = a['status'].startswith('skipped')
    links = ' · [spec](../../../%s) · [recipe](%s/%s.json)' % (a['spec'], 'recipes-skipped' if sk else 'recipes', i)
    if a in done: links += ' · [text](../v3-text/%s.json) · [ai-tags](../../ai-tags/actions/%s.json)' % (i, i)
    if os.path.exists(os.path.join(ROOT, pre + i + '-sheet.png')): links += ' · [sheet](previews/%s-sheet.png)' % i
    rows.append('| `%s` | %s | %s | %s%s |' % (i, a['nameZh'], N['dur'].get(i, '—'), ST.get(a['status'], a['status']), links))
meta_rows = []
for a in done:
    m = META.get(a['id'])
    if not m: continue
    v = m['voice']
    meta_rows.append('| `%s` | %s | %s | %d / %d（%s s） | %s | %d+%d=%d，%s，auditFailed %s |' % (
        a['id'], json.dumps(m['dose'], ensure_ascii=False), m['trainingKind'] + (' / ' + m['perSide'] if m.get('perSide') else ''),
        m['coverFrame'], m['frames'], m['coverSeconds'], ', '.join(m['scenes']), v['baseClips'], v['guideClips'], v['clips'],
        '/'.join(sorted(set(v['status']))), v['auditFailed'] or '[]'))
readme = """# 健身动作库 r14 第一至十七批 · qua 线（分支 `qua/fitness-r14`）

基线 `origin/qua/user-fix-r1` `f6e6ace6`（audit-r1 rc v6 冻结）。mhgd 2026-12-06 派单（开哥 02:07 交办），qua 4 条，按顺序一条做全：%s

第二批（mhgd 03:37 派单，同分支）：%s 跳跃/跑动动作的脚钉按腾空相位处理：`tools/fitness-r14-qua/jumpcheck.py` 只在着地窗口查脚贴地与前脚掌滑移、腾空窗口查脚离地（腾空帧不算钉地失败），站平窗口仍走 check.mjs 脚钉；数值存 `previews/<id>.jumpcheck.json`。

第三批（mhgd 04:34 派单，同分支）：%s

第四批（mhgd 05:39 派单，同分支）：%s

第五批（mhgd 06:14 派单，同分支）：%s

第六批（mhgd 06:48 派单，同分支）：%s

第七批（mhgd 07:29 派单，同分支）：%s

第八批（mhgd 08:15 派单，同分支）：%s

第九批（mhgd 09:44 派单，同分支）：%s

第十批（mhgd 11:21 派单，同分支）：%s

第十一批（mhgd 12:26 派单，同分支）：%s

第十二批（mhgd 14:05 派单，同分支）：%s

第十三批（mhgd 14:51 派单，同分支）：%s

第十四批（mhgd 15:50 派单，同分支）：%s

第十五批（mhgd 16:58 派单，同分支）：%s

第十六批（mhgd 18:05 派单，同分支）：%s

第十七批（mhgd 18:56 派单，同分支）：%s

只出沙箱预览（V5 低清拼图 + 低清 mp4；mp4 按 `.gitignore` 不进 Git，在沙箱 `output/fitness-r14-qua/<id>-preview.mp4`，已随回报发到飞书话题），**未渲染成片、未上传 R2、未切指针、未合 main、未开 PR**；配方 `reviewed:false`、`releaseEligible:false`。

工具 `tools/fitness-r14-qua/`：check.mjs / sheet.py / preview.sh / gen-recipes.py / v5 扩展从 `qua/fitness-b12-hark` 复制（只改目录与端口）；新增 `mk-actions.py`（计划）、`preview-mp4.sh` + `flatten.py` + `edge.py`（配方机位每 3 帧一张、10 fps 实时 mp4，出框检查）、`loopcheck.mjs`（spec 轨道首尾/末帧比对）、`write_text.py`（v3-text）、`write_ai_tags.py`、`meta_check.py`（coverFrame / scenes / definitionComplete，从 fitness-meta-r1 复制）、`mk-docs.py`（本文件）。共用闭式作图 `drill-anim/specs/_fr14q.mjs`。

查重（2026-12-06）：4 个 id 在全库 499 条（v3-text + release-text）与全部远端分支 `catalog/production/v3-text`、`drill-anim/specs` 无冲突；中文名无重名（相近已有：`o-stand-sidebend` 站姿举手侧屈、`t-wall-handstand-hold` 面墙靠墙倒立 / `t-wall-handstand-straddle-lower`、`h-band-bent-over-row` 踩带俯身双臂划船、`h-db-upright-row`）。`h-db-bent-over-row` 的 spec 已随 fitness-meta-r1 A 进了基线（未登记、无文本），`h-db-squat-press` 的 spec / 配方在 `qua/fitness-b7-hark`。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 预览 |
|---|---|---|---|
%s

## 自检（`check.mjs` V5 蒙皮网格 stride 6；数值见 `previews/<id>.metrics.json`）

%s

## 元数据（`tools/fitness-r14-qua/meta.json`；语音产物在沙箱 `/workspace/work/r14q-voice`，不进 Git）

| id | defaultDose | training | coverFrame / 帧数 | scenes | 语音 clips（基础+引导） |
|---|---|---|---|---|---|
%s

语音：Edge zh-CN-XiaoxiaoNeural +6%% / en-US-JennyNeural +4%%，`tools/fitness-meta-r1/voice_fill.py`；人工试听 pending。doseRange 按 r1 规则（次数 [d//2, d+d//2]、秒数 [d//2, 2d]，组数与休息为默认值单点）。family `fitness-r14-qua` 已加进 `tools/ai-tags/validate.py` 的 CANDIDATE_FAMILIES；`catalog/ai-tags/library-index.md` 用 `tools/ai-tags/index.py` 重新生成（基线上已 stale，一并带上其余候选）。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/`、candidates / 发布清单均未动；未推 main、未上传、未渲染成片、未切指针。
""" % (N['summary'], N.get('summary2', ''), N.get('summary3', ''), N.get('summary4', ''), N.get('summary5', ''), N.get('summary6', ''), N.get('summary7', ''), N.get('summary8', ''), N.get('summary9', ''), N.get('summary10', ''), N.get('summary11', ''), N.get('summary12', ''), N.get('summary13', ''), N.get('summary14', ''), N.get('summary15', ''), N.get('summary16', ''), N.get('summary17', ''), '\n'.join(rows), '\n'.join('- **%s**：%s' % (k, v) for k, v in N['how'].items()), '\n'.join(meta_rows))
open(os.path.join(ROOT, 'catalog/production/fitness-r14-qua/README.md'), 'w', encoding='utf-8', newline='\n').write(readme)
fam = {'format': 'pose-hub-motion-family@1', 'id': 'fitness-r14-qua',
  'name': {'zh': '健身动作库 r14 第一至十七批（qua 线，qua/fitness-r14）', 'en': 'Fitness Library r14 Batches 1-17 (qua line, qua/fitness-r14)'},
  'baselinePack': 'r2-v44', 'scenes': ['home'], 'reviewed': False, 'releaseEligible': False, 'release': 'fitness-r14',
  'groups': [{'nameZh': a['nameZh'], 'newIds': [a['id']]} for a in done]}
open(os.path.join(ROOT, 'catalog/production/fitness-r14-qua/family.json'), 'w', encoding='utf-8', newline='\n').write(json.dumps(fam, ensure_ascii=False, indent=2) + '\n')
print('docs', len(done), [a['id'] for a in done])
