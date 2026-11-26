# 手指朝外变体 r1 —— h-tabletop / t-reverse-plank-hold 各加一个「手指朝外」新 id（V5 样片）

分支 `codex/fingers-out-r1`，从 `origin/codex/needle-revert-r2-v28` **83f8096e** 开出。
**基线说明**：`origin/main` 当前为 **db760ba4**（r2-v25 上线）；t-reverse-plank-hold 只在 flare-warmup-r2 系列分支里（r2-v27 发布分支、r2-v28 needle-revert 分支，均未合进 main），
83f8096e 是这条链的最新头（= main + 热身 r1/r2 + r2-v26/v27/v28 发布准备），两个原动作都在里面。合并顺序：先合 needle-revert-r2-v28 链，再合本分支。

开哥 2026-11-26 19:07 提出、19:10 确认做成**变体**（新 id，原动作只增不删）。**只到样片任务卡**：不渲染（沙箱只出低清预览）、不上传、不发 pack、不切任何指针、不合并、不打 tag、不动 App 包。

## 动作（actions.json，priority `fingers-out-r1`）

| 新 id | nameZh | 变体自 | 唯一改动 |
|---|---|---|---|
| h-tabletop-fingers-out | 桌面式后撑抬髋（手指朝外） | h-tabletop（spec h-tabletop-r4.js，配方 remaining219-r1） | 双手绕腕向外转 90°：左手指 -Z（左外）、右手指 +Z（右外） |
| t-reverse-plank-hold-fingers-out | 直腿后撑静态（反向平板）（手指朝外） | t-reverse-plank-hold（spec → erectors-A-r3.js，配方 flare-warmup-r2） | 同上 |

- 新 spec import 原 spec（原文件不改），只改 `pose.base.hands.<side>.finger`（[1,0] → [0,∓1]）；腕点 `at`（= 掌根位置）、肘极向、上臂/前臂滚转、时间轴、高亮、镜头、垫子全部沿用。
- 配方 `catalog/production/fingers-out-r1/recipes/<id>.json` = 原配方逐字段复制，只换 id / nameZh / spec（+ LF sha256）并加 `fingersOutR1` 说明块；`sampledOnly: true`，`reviewed / userAccepted / releaseEligible: false`。
- 文字草稿 `catalog/production/fingers-out-r1/text/<id>.json` = 原动作草稿原样复制（h-tabletop ← catalog/production/v3-text/h-tabletop.json，t-reverse-plank-hold ← catalog/production/flare-warmup-r2/text/），只改 id / 名称 / sources / reviewStatus。
  **注意**：原文字里有「手指朝着脚」「手指朝脚」等句子，按要求未改，变体文字需开哥后续定。
- 原 id 的 spec、配方、文字逐字节不变（`git diff 83f8096e HEAD` 只有新增文件）。

## ROM 预检（ROM.md r1.1）—— 两个变体都通过；h-tabletop 原来的 htw 超限在变体里消失
详见 `rom/ROM-RESULT.md`。foreTot / htw（左/右）：h-tabletop 原 129/129、138/162 → 变体 44/42、53/74；t-reverse-plank-hold 原 82/82、59/59 → 变体 17/17、14/14。
肘截面、肩、腕截面不变或更好；滑移 0、近身 0、求解警告 0。h-tabletop 变体右侧 htw 74 离上限 75 只差 1°。

## 沙箱自检（V5 身体，stride 3）
| id | 关键数值 | 结论 |
|---|---|---|
| h-tabletop-fingers-out | 肘 176°；手 1.2 mm；手指朝外 103.5°/103.5°（原 13.5° + 90°）；掌面 18.3°（= 原）；滑移 0；自身最近 36 mm | 9/9 通过 |
| t-reverse-plank-hold-fingers-out | 肘 178.5°、膝 178.0°；髋偏离 5.1 mm；手 1.9 mm、脚跟 0；臀离垫 258 mm；手指朝外 103.5°/103.6°；掌面 16.1°（= 原）；滑移 0；自身最近 65 mm | 17/17 通过 |

**垫子（r1b，39df8e7）**：原垫 0.61 m 宽（z ±0.305 m）时手指朝外的指尖（V5 网格 |z| 最大 h 0.356 / t 0.361 m）伸出垫边；变体 spec 已把垫子加宽到 **0.85 m**（z ±0.425 m，长 1.83 m、中心不变，只改道具），指尖余量 6.9 / 6.4 cm。身体关节、四元数、手部点与 8cef2dd 逐帧 0 mm，自检数值逐项相同；ROM 只读姿态不读道具、姿态逐帧不变，结果沿用。h-tabletop 变体配方的 `output.matProp`（原 auto footprint，spec 有垫子时不生效）同步成该垫子。
**文字（r1b）**：按开哥 2026-11-26 19:41 定稿只改变体中文里「手指朝脚」相关句（`actions.json` textEdits，`gen-recipes.py` 应用并计数）；英文未改；t-reverse-plank-hold-fingers-out 的 voiceGuide set[2]「手肘伸直，手指朝两侧外」已改，正式渲染/发版前需重合成该句语音（样片不涉及）。

```bash
# 沙箱（hub 根目录起 Vite 8857；Linux 沙箱需 LD_LIBRARY_PATH=config.json ld_library_path）
python3 tools/fingers-out-r1/gen-recipes.py [--check]
node tools/fingers-out-r1/check.mjs --recipe catalog/production/fingers-out-r1/recipes/<id>.json --stride 3 --out /tmp/<id>.json
python3 tools/fingers-out-r1/precision.py /tmp/<id>.json --table
node tools/fingers-out-r1/rom/ev.mjs --jobs tools/fingers-out-r1/rom/jobs.json --out /tmp/rom.jsonl && python3 tools/fingers-out-r1/rom/table.py /tmp/rom.jsonl
```

## 文件
`actions.json` 计划；`gen-recipes.py`（原配方复制 + 换 spec）；`standards/<id>.json + .md`；`check.mjs`、`precision.py`（flare-warmup-r2 副本，只换路径）；
`rom/`（ROM 预检：ev.mjs、table.py、结果）；`produce.mjs`（flare-warmup-r2 副本，BASE 83f8096e，自己的 RENDER）；`cards/samples-<RENDER>.md` 样片任务卡。

## 样片渲染（Windows 本机渲染机）
任务卡：`cards/samples-39df8e7.md`（RENDER `39df8e7` = 内容提交 39df8e7c19b1c86277a6f55577fd45753c647bcc；r1 旧卡 `cards/samples-8cef2dd.md` 作废：指尖出垫）。
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git fetch origin; git checkout codex/fingers-out-r1; git pull --ff-only
node tools/fingers-out-r1/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-26_fingers-out-r1_39df8e7`，样片 `<out>\samples\<id>.720.mp4`，总览推孤立分支 `qa/fingers-out-r1`；视频、母帧、PNG 不进 Git。
- 正式渲染（开哥审过同一 RENDER 的样片之后另发卡）：`--final`（QA 推 `qa/fingers-out-r1-final`）。

## 正式渲染 + 发布 r2-v29（分支 `codex/fingers-out-r2-v29-publish`）
开哥 2026-11-26 19:58 看过样片（qa/fingers-out-r1 63053c4d）同意：正式渲染、上传新对象、发布 pack r2-v29。**不切 dev/beta/stable 指针、不合并、不打 tag。**
- r2-v29 = 线上 r2-v28（293 个，sha 5e472856…）逐字节不变 + 追加 `h-tabletop-fingers-out`、`t-reverse-plank-hold-fingers-out` = 295；新对象 40（6 成片 + 30 语音 + 4 目录）。
- 变体英文按已批准中文同义改（`gen-recipes.py` 的 `EN_EDITS`，只改「fingers toward your feet」4 处）；RENDER 仍为 39df8e7（文字稿、生成脚本、publish/ 不被渲染器读取，已加入 `RENDER_EXCLUDE`）。
- 语音：与原动作线上语音文字相同的 24 段沿用原字节，重合成 6 段（两个 name 中英 + t 的 g.set.2 中英）。
- 任务卡 `publish/PUBLISH-R2-V29.md`；脚本见卡末附表；沙箱自测 `python3 tools/fingers-out-r1/publish/test_publish.py`。
