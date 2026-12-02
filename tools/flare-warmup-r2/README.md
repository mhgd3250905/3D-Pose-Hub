# Flare 练前热身第二版 r2 —— 3 个新热身动作（V5 样片）

分支 `codex/flare-warmup-r2`，从 `origin/codex/flare-warmup-r1-publish` **62444e3e** 开出（含 r2-v26 发布工具与热身 r1 全部工具/动作）。
**基线说明**：`origin/main` 当前为 **db760ba4**（Merge PR #52：r2-v25 上线）；r2-v26 的发布分支（`codex/flare-warmup-r1` / `codex/flare-warmup-r1-publish`）**尚未合并进 main**，
所以本分支以 62444e3e 为基准（`produce.mjs` 的 BASE），与 main 的差别 = 热身 r1（未合并）+ 本批新增文件。合并顺序：先合 r1 发布分支，再合本分支。
开哥 2026-11-26 14:57 确认「练前热身第二版」，需新做 3 个动作。**只到样片为止**：不上传成片、不发 pack、不切任何指针、不合并、不打 tag。

## 动作（全部新 id，徒手、瑜伽垫；actions.json `actions`，priority `warmup-r2`）

| id | 名称 | 剂量（开哥定稿） | 动画循环 | 不能代替它的老动作 |
|---|---|---|---|---|
| t-quadruped-straight-leg-raise | 四足直腿后上抬 | 每侧 10 次 | 8 s：2 次（右腿，App 镜像左侧） | glute-max-B（弹力带）、h-donkey-kick（屈膝）、w-bird-dog（抬对侧手） |
| t-standing-straddle-hands-floor | 站姿分腿俯身双手撑地 | 静态 2 分钟 | 8 s：保持中一次呼吸 | n-wide-fold（扶椅） |
| t-reverse-plank-hold | 直腿后撑静态（反向平板） | 保持 30 秒 | 8 s：顶端全程保持 | erectors-A（反复抬落髋） |

- catalog 核实（线上 r2-v25 285 个 + r2-v26 新增 5 个）：**没有站姿双手撑地的分腿体前屈**（n-wide-fold 扶椅、n-straddle-fold 坐姿、h-close-stance-forward-fold-native 并脚手下垂）。
- t-quadruped-straight-leg-raise 身体 import `glute-max-B.js`、t-reverse-plank-hold import `erectors-A-r3.js`（线上同款身体，原文件不改），只在新 spec 里改时间轴/道具/手型/少量求解参数；
  t-standing-straddle-hands-floor 为新写 spec。细节见 `standards/<id>.md`。
- 文字/剂量草稿 `catalog/production/flare-warmup-r2/text/<id>.json`（**AI 草稿，未审**；剂量按开哥定稿）：讲解只讲怎么做对（`tools/action-package-v3/text.py`：0 错、`--tempo` 0 命中、`--weak` 0），
  不喊「现在做什么」，不跟计数踩点；hold 动作按现有规范结尾 3-2-1 倒数、讲解句间隔 ≤ 10 秒（2 分钟那个共 12 句）。

## 文件
- `actions.json` 计划；`standards/<id>.json + .md` 可量化标准；`check.mjs`、`gen-recipes.py`、`review-sheet.py`（r1 副本，只换路径）；
- `precision.py`（r1 副本 + 标 "warmup r2" 的新度量：直腿仰角、支撑膝最低点、髋线侧倾、站距、髋/头高、躯干俯身角、脚跟最低点；
  `transition` 改用真实采样时间（check.mjs 会把 --render 帧插进 stride 采样，间隔不均））；
- `produce.mjs` 渲染（r1 副本，BASE 62444e3e，自己的 RENDER 固定；母帧渲染器仍是基准里未改的 `tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`，裆部 crotchfix-v5-r2 默认开）；
- `cards/samples-<RENDER>.md` 样片任务卡。
- 老动作、V5 运行时、引擎、道具、热身 r1 文件一字未改（produce.mjs 预检逐字节比对 62444e3e）。

## 沙箱自检结果（V5 身体，stride 3；裆部 audit.mjs --cf-compare stride 10）

| id | 关键数值 | 结论 |
|---|---|---|
| t-quadruped-straight-leg-raise | 工作腿膝角最小 179.9°；顶端直腿高于髋线 10.7°、起落低于 11.1°（摆幅 21.8°）；起落脚尖离垫 1.9 mm；双肘 178.5°；手最低点 1.9 mm；支撑膝 -0.1 mm；手/膝滑移 0 mm；髋线侧倾变化 0°；抬起 10→90% 0.9 s；自身最近 96 mm；裆部鼓包 11.7 mm | 16/16 通过 |
| t-standing-straddle-hands-floor | 膝角 177.0°；踝间距 124 cm；躯干俯身 115°；手最低点 1.9 mm、脚 0 mm；肘 174°；手脚滑移 0 mm；髋高变化 0 mm、头高变化 3.2 mm；自身最近 158 mm；裆部 16.8 mm | 12/12 通过 |
| t-reverse-plank-hold | 肘 178.5°、膝 178.0°；髋偏离肩—踝连线 5.1 mm（变化 0）；胸—髋—踝 179°；手 1.9 mm、脚跟 0 mm；臀离垫 258 mm；滑移 0 mm；自身最近 65 mm；裆部 2.9 mm | 13/13 通过 |

修过的：直腿后上抬支撑膝穿垫 2.4 mm → 膝点 +2.5 mm；起落脚尖悬空 8.5 mm → 低于髋线 12.15°；右肘被拉到 171.8° → 手臂 reach 权重 20 + 骨盆绕脊柱微转 h1。

```bash
# 沙箱（hub 根目录起 Vite 8857）
python3 tools/flare-warmup-r2/gen-recipes.py
node tools/flare-warmup-r2/check.mjs --recipe catalog/production/flare-warmup-r2/recipes/<id>.json --stride 3 --out /tmp/<id>.json
python3 tools/flare-warmup-r2/precision.py /tmp/<id>.json --table
```

## 样片渲染（Windows 本机渲染机）
任务卡：`cards/samples-47a31ba.md`（RENDER `47a31ba` = 内容提交 47a31bab174ed280062ce660b30a1536cf9ab978）。
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/flare-warmup-r2
git pull --ff-only
git log --oneline -1
node tools/flare-warmup-r2/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-26_flare-warmup-r2_<RENDER 前 7 位>`，样片 `<out>\samples\<id>.720.mp4`，总览推孤立分支 `qa/flare-warmup-r2`；视频、母帧、PNG 不进 Git。
- `--only id,id` 只重渲个别；Vite 504（Outdated Optimize Dep）：删 `node_modules\.vite` 后加 `--vite-force` 重试一次。
- 正式渲染（开哥审过同一 RENDER 的样片之后另发卡）：`--final`（QA 推 `qa/flare-warmup-r2-final`）。

## 发布 r2-v27（分支 `codex/flare-warmup-r2-publish`，开哥 2026-11-26 16:14 看过样片同意正式渲染、语音、上传、做新 pack；不切任何指针）
- r2-v27 = 线上 r2-v26 的 290 个动作逐字节不变 + 追加 3 个热身 r2 新动作 = 293；上传 77 个新对象（9 成片 + 64 语音 + 4 目录）。
- 工具与任务卡在 `publish/`：`PUBLISH-WARMUP-R2.md`（渲染机照抄）、`build_r2_v27.py`、`voice_warmup.py`、`verify_warmup_media.py`、`warmup_preflight_test.dart`、`REVIEW-DRAFTS.md`（文字全文，待开哥看）。
- `produce.mjs` 的渲染内容排除列表加了 `tools/flare-warmup-r2/publish`（发布工具不被渲染读取）；RENDER 仍是 47a31ba。
