# Flare 练前热身 r4 —— 4 个动作（V5 样片）

分支 `codex/flare-warmup-r4`，从 `origin/codex/fingers-out-r2-v29-pointer-stable` **bc7d83c2** 开出（= main db760ba4 + 热身 r1/r2 + r2-v26…r2-v29 发布准备 + r2-v29 dev/beta/stable 指针卡；
r2-v29 已在三个渠道上线，这条链都未合进 main）。**基线说明**：2026-11-27 22:0x fetch 后 `origin/main` 仍为 **db760ba4**，不含 r2-v29 / fingers-out；
bc7d83c2 是含 r2-v29 已发布内容的最新头（发布分支 `codex/fingers-out-r2-v29-publish` 61cf8ba6 之后只多了 3 个指针卡提交）。合并顺序：先合 r2-v26…v29 链，再合本分支。
开哥 2026-11-27 22:00 确认动作。**只到样片任务卡**：不派渲染机（由 hark-sk 派）、不上传、不发 pack、不切任何指针、不合并、不打 tag、不合成语音。

## 动作（actions.json `actions`，priority `warmup-r4`；全部新 id，原 id 文件逐字节不变）

| id | 名称 | 剂量（开哥） | 动画循环 | 说明 |
|---|---|---|---|---|
| t-wall-leg-arc-swing | 面墙画弧摆腿 | 每侧 8 次 | 8 s：3 次（右腿，App 镜像左腿） | 新写 spec；草案「左腿贴地向内横扫」不做 |
| t-high-plank-back-kick | 高平板侧后方直腿高踢 | 每侧 6–8（草稿写 8），左右交替 | 8 s：右踢 + 左踢 | 身体 = 线上 t-pushup-plus 顶端（import serratus-A.js） |
| t-prone-straight-leg-raise | 趴姿直腿后踢 | 每侧 8 次，顶点停 1 秒 | 8 s：2 次（右腿，App 镜像） | 新写 spec（n-prone-hip-ext 是屈膝版，不复用） |
| glute-max-A-straight-line | 单腿臀桥（顶点一直线） | 每侧 8 次，顶点停 1 秒 | 8 s：2 次（左脚踩地发力，同原动作） | glute-max-A 的变体（import glute-max-A-r4.js） |

### glute-max-A 复用核对（线上 spec glute-max-A-r4.js / 配方 remaining219-r1，沙箱 V5）
顶点肩—髋—膝 174.5°（矢状面，已基本一直线）、支撑膝 82–93°、骨盆水平 —— 符合；
**悬空腿底部 7.5°、顶点 36.5°**（要求全程约 45°，起始几乎贴垫）、**V5 手掌离垫 20–21 mm**（悬空）—— 不符 → 不复用，新建变体 `glute-max-A-straight-line`，原 id 一字不动。
详见 `standards/glute-max-A-straight-line.md`。

## 文件
- `actions.json` 计划；`standards/<id>.json + .md` 可量化标准；`check.mjs`（fingers-out-r1 副本 + 读 actions.json `meshClip` 作默认 --mesh-clip）、`gen-recipes.py`（flare-warmup-r2 副本，
  baseRecipe 变体改新 id）、`review-sheet.py`、`precision.py`（fingers-out-r1 副本 + 标 "warmup r4" 的新度量：臀桥矢状面直线角、悬空腿仰角、踢腿仰角/外展/绷脚背角、支撑侧平板线、
  画弧方位角/离下角/交叉量、网格穿入）；`rom/`（ROM 预检，fingers-out-r1 副本）；`produce.mjs`（fingers-out-r1 副本，BASE bc7d83c2，自己的 RENDER）；`cards/samples-<RENDER>.md` 样片任务卡。
- 文字草稿 `catalog/production/flare-warmup-r4/text/<id>.json`（**AI 草稿，未审**；剂量按开哥）：`tools/action-package-v3/text.py` 的 validate（STRICT）0 错、tempo 0、weak 0；讲解只讲怎么做对，不跟节拍。

## 沙箱自检结果（V5 身体，stride 3；全部通过）

| id | 关键数值 | 结论 |
|---|---|---|
| t-wall-leg-arc-swing | 起点右踝在左踝左侧 72 mm（交叉在前）；方位 −37° → 140°（扫过 177°），终点离竖直向下 45°（侧后上方）；摆腿膝 174°、支撑膝 177°；摆动脚离地 ≥ 39 mm；脚离墙 ≥ 36 mm、躯干离墙 397 mm；手掌贴墙 0.2 mm、肘 163°；上身前倾 20°；滑移 0；小腿不插入；大腿内侧网格重叠 24.5 mm（交叉时软接触） | 22/22 |
| t-high-plank-back-kick | 肘 178.4°；手 2.7 mm；滑移 0.2 mm；踝高于髋 8.8°；比起始多外展 11.9°；膝 175.8°；绷脚背 152°；支撑侧平板线 −8.8…−1.6 mm（不塌不撅）；顶点 0.9 s（含缓动）；抬起 0.5 s、放回 0.6 s；左右各 1 次 | 17/17（+ 求解警告参考项，见下） |
| t-prone-straight-leg-raise | 踝上升 129 mm；膝 174°；正后方（偏 0.1°）；腹部/骨盆离垫 4–5 mm；左右髋高差 0；顶点 1.3 s（含缓动）；放下 0.9 s；腿不穿垫（−0.1 mm）；下手 1.9 mm、上手叠在下手背 −0.2 mm、额头—上手 2.2 mm、两手不穿模；前臂贴垫 −0.3 mm | 19/19 |
| glute-max-A-straight-line | 顶点胸—髋—膝 174.3°；顶髋 161 mm；悬空腿全程 45.0°、膝 175.7°；支撑膝 81.5°；骨盆侧倾 0；手 1.9 mm；头 3.8 mm；左脚滑移 0 | 18/18 |

已知 / 待开哥看：
- 高平板踢腿：hub 在肩胛前推的顶点每帧报「手腕已限制在原始手臂能够到达的位置」（亚毫米，手掌滑移 0.2 mm）；线上 t-pushup-plus 顶点同样如此（沙箱复现 4/8 帧），按参考项记。
- 趴姿：V5 直腿俯卧时大腿前侧离垫约 27 mm（小腿/脚尖贴垫），与线上 t-prone-t-w 同样的人台比例，未改。
- 画弧摆腿：交叉起点两大腿内侧网格重叠约 2.4 cm（在大腿上 1/3、镜头背侧），按软接触记；要更少就得减少交叉量或更屈髋（脚更靠近墙）。

```bash
# 沙箱（hub 根目录起 Vite 8857；Linux 沙箱需 LD_LIBRARY_PATH=config.json ld_library_path）
python3 tools/flare-warmup-r4/gen-recipes.py [--check]
node tools/flare-warmup-r4/check.mjs --recipe catalog/production/flare-warmup-r4/recipes/<id>.json --stride 3 --out /tmp/<id>.json
python3 tools/flare-warmup-r4/precision.py /tmp/<id>.json --table
node tools/flare-warmup-r4/rom/ev.mjs --jobs <jobs.json> --out /tmp/rom.jsonl && python3 tools/flare-warmup-r4/rom/table.py /tmp/rom.jsonl
```

## 样片渲染（Windows 本机渲染机）
任务卡：`cards/samples-c9c872e.md`（RENDER `c9c872e` = 内容提交 c9c872eff5fd870358ec3f489e9d3c5de74db822）。
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git fetch origin; git checkout codex/flare-warmup-r4; git pull --ff-only
node tools/flare-warmup-r4/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-27_flare-warmup-r4_c9c872e`，样片 `<out>\samples\<id>.720.mp4`，总览推孤立分支 `qa/flare-warmup-r4`；视频、母帧、PNG 不进 Git。
- 正式渲染（开哥审过同一 RENDER 的样片之后另发卡）：`--final`（QA 推 `qa/flare-warmup-r4-final`）。
