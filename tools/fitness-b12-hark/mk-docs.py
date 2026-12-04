#!/usr/bin/env python3
"""fitness-b12-hark: writes catalog/production/fitness-b12-hark/{README.md,family.json} and tools/fitness-b12-hark/RENDER-CARD.md
   from actions.json statuses + previews/<id>.metrics.json. SPLIT_NOTE below says what happened to the split stance action."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = json.load(open(os.path.join(ROOT, 'tools/fitness-b12-hark/actions.json')))['actions']
M = {a['id']: json.load(open(os.path.join(ROOT, 'catalog/production/fitness-b12-hark/previews/%s.metrics.json' % a['id'])))
     for a in P if os.path.exists(os.path.join(ROOT, 'catalog/production/fitness-b12-hark/previews/%s.metrics.json' % a['id']))}
FR = {'h-db-horse-stance-lateral-raise': (8, 240), 'h-db-standing-alternating-front-raise': (8, 240), 'h-horse-stance-twist-reach': (10.667, 320), 'h-split-stance-overhead-reach': (10.667, 320), 'h-tall-kneeling-overhead-reach': (10, 300), 'h-half-kneeling-overhead-reach': (10.667, 320)}
NOTE = json.load(open(os.path.join(ROOT, 'tools/fitness-b12-hark/notes.json'), encoding='utf-8'))
passing = [a for a in P if a['status'] == 'sandbox-passing']
rows = []
for a in P:
    d, n = FR[a['id']]
    st = {'sandbox-passing': '**自检过**', 'skipped-two-rounds': '**两轮未过，跳过**'}.get(a['status'], a['status'])
    links = ' · [spec](../../../drill-anim/specs/%s.js) · [recipe](recipes/%s.json)' % (a['id'], a['id'])
    if a['status'] == 'sandbox-passing': links += ' · [text](../v3-text/%s.json)' % a['id']
    if a['id'] in M: links += ' · [sheet](previews/%s-sheet.png)' % a['id']
    rows.append('| `%s` | %s | %s s（%d 帧） | %s%s |' % (a['id'], a['nameZh'], d, n, st, links))
ids = {a['id'] for a in P}
rows += [r for i, r in (('h-tall-kneeling-overhead-reach', '| `h-tall-kneeling-overhead-reach` | 跪立双臂上举 | — | **未开始**（到时） |'), ('h-half-kneeling-overhead-reach', '| `h-half-kneeling-overhead-reach` | 半跪双臂上举 | — | **未开始**（到时） |')) if i not in ids]
readme = """# 健身动作 · 第十一批（Hark 分支 `qua/fitness-b12-hark`）

基线 `origin/qua/fitness-b10-hark` `5ab49833`（含 b10 马步、v5r2 握拳、毛巾侧屈）。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单 4 个 + 余量 2 个，限时约 60 分钟：%s

工具照 b10：`tools/fitness-b12-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b10-hark` 复制，只改目录名；新增 `mk-actions.py`（写 actions.json）、`mk-text.py`（文案草稿，含禁词检查）、`mk-docs.py`（本文件）。共用的马步 / 手臂闭式函数放在 `drill-anim/specs/_fb11h-raise.mjs`（马步常数照抄 b10 `h-horse-stance-punch`）。

查重（2026-12-04）：拉取全部远端分支后，6 个新 id 与 6 个中文名在 234 个远端引用（含 origin/main）的 catalog / drill-anim 下 `git grep` 均无命中。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
%s

## 做法与自检（`tools/fitness-b12-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

%s

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、drill-anim/page 其它文件、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
""" % (NOTE['summary'], '\n'.join(rows), '\n'.join('- **%s**：%s' % (k, v) for k, v in NOTE['how'].items()))
open(os.path.join(ROOT, 'catalog/production/fitness-b12-hark/README.md'), 'w', encoding='utf-8', newline='\n').write(readme)
fam = {'format': 'pose-hub-motion-family@1', 'id': 'fitness-b12-hark',
  'name': {'zh': '健身动作 · 第十一批（Hark 分支 qua/fitness-b12-hark）', 'en': 'Fitness Movements, Batch 11 (Hark branch qua/fitness-b12-hark)'},
  'baselinePack': 'r2-v44', 'scenes': ['home'], 'reviewed': False, 'releaseEligible': False,
  'groups': [{'nameZh': a['nameZh'], 'newIds': [a['id']], 'plannedId': a['id'], 'existingIds': [a['related']] if a['related'] else [], 'status': a['status'], 'note': NOTE['family'][a['id']]} for a in P]
  + [g for g in [{'nameZh': '跪立双臂上举', 'newIds': [], 'plannedId': 'h-tall-kneeling-overhead-reach', 'existingIds': ['h-tall-kneeling-hip-hinge'], 'status': 'not-started', 'note': 'not started (60 min box).'},
     {'nameZh': '半跪双臂上举', 'newIds': [], 'plannedId': 'h-half-kneeling-overhead-reach', 'existingIds': ['s-kneel-hipflex'], 'status': 'not-started', 'note': 'not started (60 min box).'}] if g['plannedId'] not in ids]}
json.dump(fam, open(os.path.join(ROOT, 'catalog/production/fitness-b12-hark/family.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(FR[a['id']][1] for a in passing)
card = """# 渲染任务卡：健身动作第十一批（Hark，`qua/fitness-b12-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\\PoseHub-v3\\runs\\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b10 一致，渲染器内置）。
- **交标准合成版**：`compose.py` 出的标准 `loop.720.mp4` 直接复制，不换帧、不另编码。
- 本卡只有自检过的 %d 个动作：%s。%s

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b12-hark
git checkout --detach origin/qua/fitness-b12-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b12-hark'
$ids = %s
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b12-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，原样复制到 `F:\\动作产物\\fitness-b12-hark-20261204\\<id>.mp4`（标准合成版，不换帧、不另编码）。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
%s
| 合计 | | %d |

## 看样重点
%s
""" % (len(passing), '、'.join('`%s`' % a['id'] for a in passing), NOTE['cardExtra'], ','.join("'%s'" % a['id'] for a in passing),
       '\n'.join('| %s | %s s | %d |' % (a['id'], FR[a['id']][0], FR[a['id']][1]) for a in passing), tot,
       '\n'.join('- **%s**：%s' % (a['nameZh'], NOTE['look'][a['id']]) for a in passing))
open(os.path.join(ROOT, 'tools/fitness-b12-hark/RENDER-CARD.md'), 'w', encoding='utf-8', newline='\n').write(card)
print('docs', len(passing), tot)
