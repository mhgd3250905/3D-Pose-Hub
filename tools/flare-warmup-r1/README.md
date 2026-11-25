# Flare 练前热身（开哥实战版）r1 —— 5 个新热身动作（V5 样片）

分支 `codex/flare-warmup-r1`，从 `origin/main` db760ba4（Merge PR #52：r2-v25 上线）开出。hark-mhgd 2026-11-25 19:49 派单，开哥 19:51 放行：编动作、推分支、出样片。
**只到样片为止**：不上传成片、不发 pack、不切任何指针、不合并、不打 tag。

## 动作（全部新 id，徒手、瑜伽垫；actions.json `actions`）

| id | 名称 | 剂量（开哥定稿） | 循环 |
|---|---|---|---|
| t-quadruped-wrist-shift | 跪姿撑地三向移重（掌心） | 前 5 → 左倾 5 → 右倾 5，共 2 组 | 12 s：前/左/右各 1 次 |
| t-quadruped-wrist-circle | 跪姿撑地上身绕圈（掌心） | 一个方向 5 圈 + 反方向 5 圈，幅度由小到大 | 16 s：2 圈 + 反向 2 圈 |
| t-quadruped-backhand-press | 跪姿手背撑地挤压（单向） | 10 次 | 8 s：2 次 |
| t-9090-hip-switch-planted | 90/90 左右换髋（双脚不动） | 一左一右算 1 次，共 10 次 | 8 s：左右各 1 次 |
| t-9090-back-knee-lift | 90/90 后腿膝盖抬起（脚踩地） | 每侧 8 次 | 8 s：2 次（左腿示范） |

- **t-9090-hip-switch-planted 是现有 s-9090（90/90 坐姿换髋，legacy-fix r1 换髋重做版）的备选**：动作相同，建议复用 s-9090；本 id 只改了 s-9090 在 V5 上量出的几处（双脚滑动 → 定点、定格时臀/小腿悬空 → 坐实、上身后仰 13–23° → 3°），见 `standards/t-9090-hip-switch-planted.md`。
- t-9090-back-knee-lift 与 h-9090-liftoff（90/90 后腿主动抬起：膝贴地抬脚）不同：脚不动、抬膝。
- 文字/剂量草稿 `catalog/production/flare-warmup-r1/text/<id>.json`（AI 草稿，未审；剂量按开哥定稿）。

## s-9090 双脚不动修正（2026-11-25 晚，开哥同意）
- 现有 s-9090（90/90 坐姿换髋，legacy-fix r1 换髋版 s-9090-lfx1，crotchfix r2）按 t-9090-hip-switch-planted 修正：双脚全程不动、坐实在垫上、上身直立（≤5°）。
  新 spec `drill-anim/specs/s-9090-wu1.js`（动作与 t-9090-hip-switch-planted 逐字相同）、配方 `catalog/production/flare-warmup-r1/recipes/s-9090.json`
  （线上 legacy-fix-r1 配方原样复制只换 spec），标准 `standards/s-9090.json/.md`。**id、文字（legacy-fix-r1/text/s-9090.json 未改）、剂量不变。**
- **热身清单建议改用修好的 s-9090**（剂量 10 次在 doseRange 4–12 内），t-9090-hip-switch-planted 与它完全重复；t- 文件保留不删，用哪个由 hark-sk 与开哥定。
- 样片：actions.json priority `s9090-planted`，`produce.mjs` 默认只渲 s-9090（RENDER 6b9d73a），输出 `F:/PoseHub-v3/runs/2026-11-25_s9090-planted_<RENDER 前 7 位>`，
  QA 推 `qa/s9090-planted`；任务卡 `cards/samples-6b9d73a.md`。5 个热身新动作的样片已从 f24ef77（RENDER bef5157）出过。
- `--final`（开哥审过样片后另发卡）渲 actions.json 全部 6 个（5 个热身 + s-9090）。

## 文件
- `actions.json` 计划（机位、自检的接触窗口、阶段时间窗、预览帧）；`standards/<id>.json + .md` 每个动作的可量化标准；
- `check.mjs`（tools/flare2-moves-r3/check.mjs 的副本，只改计划路径；V5 扩展直接读 tools/flare2-moves-r3/v5/v5r2-ext.js）；
- `precision.py`（r3 副本 + 标 "warmup r1" 的新度量：肩相对手腕水平偏移、手背撑地、90/90 膝高/腿最低点/骨盆朝向、踝水平位移）；
- `gen-recipes.py` → `catalog/production/flare-warmup-r1/recipes/<id>.json`；`review-sheet.py` 沙箱评审图；
- `produce.mjs` 渲染（r3 副本，母帧渲染器直接用基准里未改的 `tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`：V5 + v5r2 扩展 + 裆部 crotchfix-v5-r2 默认开启；合成 `tools/action-package-v3/compose.py --profile tools/v5/profile-v5.json`）。
- 老动作、V5 运行时、引擎、道具一字未改（produce.mjs 预检会逐字节比对基准）。

## 沙箱自检（不进渲染）
```bash
# hub 根目录起 Vite 8857（drill-anim/config.json app_url），然后：
python3 tools/flare-warmup-r1/gen-recipes.py
node tools/flare-warmup-r1/check.mjs --recipe catalog/production/flare-warmup-r1/recipes/<id>.json --stride 3 --out /tmp/<id>.json
python3 tools/flare-warmup-r1/precision.py /tmp/<id>.json --table
```
裆部另用 legacy-audit-r2 的 audit.mjs `--cf-compare` 量（crotchfix-v5-r2 下鼓包 < 28 mm）。

## 样片渲染（Windows 本机渲染机）
当前任务卡：`cards/samples-6b9d73a.md`（s-9090 修正样片，RENDER `6b9d73a`）；5 个热身新动作：`cards/samples-bef5157.md`（RENDER `bef5157`，在 f24ef77 上跑）。
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/flare-warmup-r1
git pull --ff-only
git log --oneline -1
node tools/flare-warmup-r1/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-25_flare-warmup-r1_<RENDER 前 7 位>`，样片在 `<out>\samples\<id>.720.mp4`，总览推孤立分支 `qa/flare-warmup-r1`；视频、母帧、PNG 不进 Git。
- 只重渲个别动作：`--only id,id`；Vite 504（Outdated Optimize Dep）：删 `node_modules\.vite` 后加 `--vite-force` 重试一次。
- 正式渲染（开哥审过同一 RENDER 的样片之后另发卡）：`node tools/flare-warmup-r1/produce.mjs --final`（不接受 `--only`，QA 推 `qa/flare-warmup-r1-final`）。

## 发布 r2-v26（分支 `codex/flare-warmup-r1-publish`，2026-11-25 开哥 22:15 同意正式出片、上传、做新 pack；不切任何指针）
- r2-v26 = 线上 r2-v25 的 284 个动作逐字节不变 + s-9090 换双脚不动修正成片（文字 / 语音不变）+ 追加 5 个热身新动作 = 290；上传 92 个新对象（18 成片 + 70 语音 + 4 目录）。
- 工具与任务卡在 `publish/`：`PUBLISH-WARMUP-R1.md`（渲染机照抄）、`build_r2_v26.py`、`voice_warmup.py`、`verify_warmup_media.py`、`warmup_preflight_test.dart`、`REVIEW-DRAFTS.md`（文字草稿待开哥看）。
- `produce.mjs` 的渲染内容排除列表加了 `tools/flare-warmup-r1/publish`（发布工具不被渲染读取）；文字稿按 `text.py` 修过（不在渲染内容里）。
