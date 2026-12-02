# Flare 练前热身 r4 —— 4 个动作（V5 样片）

分支 `codex/flare-warmup-r4`，从 `origin/codex/fingers-out-r2-v29-pointer-stable` **bc7d83c2** 开出（= main db760ba4 + 热身 r1/r2 + r2-v26…r2-v29 发布准备 + r2-v29 dev/beta/stable 指针卡；
r2-v29 已在三个渠道上线，这条链都未合进 main）。**基线说明**：2026-11-27 22:0x fetch 后 `origin/main` 仍为 **db760ba4**，不含 r2-v29 / fingers-out；
bc7d83c2 是含 r2-v29 已发布内容的最新头（发布分支 `codex/fingers-out-r2-v29-publish` 61cf8ba6 之后只多了 3 个指针卡提交）。合并顺序：先合 r2-v26…v29 链，再合本分支。
开哥 2026-11-27 22:00 确认动作。**只到样片任务卡**：不派渲染机（由 hark-sk 派）、不上传、不发 pack、不切任何指针、不合并、不打 tag、不合成语音。

## 动作（actions.json `actions`，priority `warmup-r4`；全部新 id，原 id 文件逐字节不变）

| id | 名称 | 剂量（开哥） | 动画循环 | 说明 |
|---|---|---|---|---|
| t-wall-leg-arc-swing | 面墙画弧摆腿 | 每侧 8 次 | 8 s：2 次（右腿，App 镜像左腿） | 新写 spec；**23:22 改高位大弧**（左前上方 → 身前 → 右侧高抬腿） |
| t-high-plank-back-kick | 宽分腿平板直腿上抬（原名 高平板侧后方直腿高踢） | 每侧 6–8（草稿写 8），左右交替 | 8 s：右 + 左 | 身体 = 线上 t-pushup-plus 顶端；**23:43 改宽分腿、在张开位置往上抬** |
| t-prone-straight-leg-raise | 分腿趴姿直腿后踢（原名 趴姿直腿后踢） | 每侧 8 次，顶点停 1 秒 | 8 s：2 次（右腿，App 镜像） | 新写 spec；**23:43 改分腿俯卧** |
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

**2026-11-27 23:3x–23:5x 修订（开哥看 c9c872e 样片）**：t-wall-leg-arc-swing（23:22 弧线太低 → 高位大弧）、t-high-plank-back-kick（23:43 → 宽分腿平板、在张开位置直腿往上抬）、
t-prone-straight-leg-raise（23:43 → 分腿俯卧再抬腿）重写；glute-max-A-straight-line 未改（文件逐字节同 c9c872e）。id 全部不变。

| id | 关键数值 | 结论 |
|---|---|---|
| t-wall-leg-arc-swing | 起点（左前上方）世界方位 −60°、离竖直向下 85°、屈髋 72.5° / 内收 27.3°、右踝在髋下 87 mm、越过左踝 558 mm；经过身前最低 E ≈ 37°（踝在髋下 ~0.66 m，墙挡）；终点（右侧）方位 80°、E 85°、外展 52.0°、踝在髋下 67 mm；骨盆随腿转 +30° → −25°；摆腿膝 174°、绷脚背 125–135°；支撑膝 177°；腿/脚离墙最小 22.7 mm；手掌贴墙 0.2 mm、肘 169°；上身前倾 56–60°；滑移 0；大腿网格重叠 18.9 mm | 29/29 |
| t-high-plank-back-kick | 每条腿外展 40.6°、两踝间距 124 cm；抬腿髋后伸 +23.7°（峰值 32.8°，ROM 硬上限 40°），踝高于髋 7.2°；外展变化 0.7°（在张开位置往上抬）；膝 176.8°；绷脚背 161°；矢状面平板线 −4.7…+4.0 mm；肘 178°；手 2.7 mm；滑移 0.3 mm；顶点 0.9 s、抬 0.5 s、放 0.6 s；左右各 1 次 | 全过（求解警告为参考项，同线上 t-pushup-plus） |
| t-prone-straight-leg-raise | 每条腿外展 36.9°、两大腿夹角 90°；抬腿髋后伸 +11.2°、踝上升 129 mm；外展变化 −0.1°；膝 174°；骨盆/腹部离垫 4–5 mm；左右髋高差 0；顶点 1.3 s、慢放 0.9 s；双手叠放 −0.2 mm、额头 2.2 mm、前臂贴垫 −0.3 mm | 全过 |
| glute-max-A-straight-line | （未改）顶点胸—髋—膝 174.3°；悬空腿全程 45.0°；支撑膝 81.5°；手 1.9 mm | 18/18 |

已知 / 待开哥看：
- 画弧摆腿：**面墙双手扶墙时腿 + 脚（约 1 m）比手臂够得到的墙距（约 0.75 m）长**，腿经过正前方不可能抬到髋高；现在两端抬到接近髋高，身前一段下沉（弧线离开墙面平面）。
  纯正右侧抬到髋高需外展约 90°，超 V5 ROM 上限 60°，所以终点在右侧偏前 10°。若要整条弧都在髋高，得改成侧对墙、单手（左手）扶墙。
- 高平板：hub 在肩胛前推的顶点每帧报「手腕已限制在原始手臂能够到达的位置」（亚毫米），线上 t-pushup-plus 同样如此；分腿后还每帧报「脚踝已按真实腿长限制」
  （自由脚模式下骨盆重解时往头侧挪约 3 mm，腿拉到全长，关节位置误差 0、脚滑移 0.3 mm）；把踝往髋拉 2 / 6 mm 试过两次都去不掉，按参考项记。
- 趴姿：V5 直腿俯卧时大腿前侧离垫约 27 mm（小腿/脚尖贴垫），与线上 t-prone-t-w 同样的人台比例，未改。
- 两个分腿动作的垫子加宽到 1.5 m（张开的双脚仍在垫上）。

```bash
# 沙箱（hub 根目录起 Vite 8857；Linux 沙箱需 LD_LIBRARY_PATH=config.json ld_library_path）
python3 tools/flare-warmup-r4/gen-recipes.py [--check]
node tools/flare-warmup-r4/check.mjs --recipe catalog/production/flare-warmup-r4/recipes/<id>.json --stride 3 --out /tmp/<id>.json
python3 tools/flare-warmup-r4/precision.py /tmp/<id>.json --table
node tools/flare-warmup-r4/rom/ev.mjs --jobs <jobs.json> --out /tmp/rom.jsonl && python3 tools/flare-warmup-r4/rom/table.py /tmp/rom.jsonl
```

## r5（2026-11-29，分支 `codex/flare-warmup-r5`，从 5d000ba0 开出）—— 只改 t-wall-leg-arc-swing
开哥 02:55 看 c630af2 样片：「腿从左侧抬起来，然后画弧线再到右侧抬起来……应该可以画出一个比较圆润的弧线……后半程是一个不够圆润的角弧线。」
- 原因：c630af2 让扫腿每个方位都贴「墙面净空 / ROM」上限，正前方被墙压到 E 37°，于是脚在左前方贴墙骤降、沿墙低位横移、到右前方再骤升（两个拐角，脚踝相邻帧方向最多转 83°）。
- r5：腿方向在世界坐标里沿单位球面上过「起点 A / 髋下偏前最低点 B（世界方位 5°、离竖直向下 25°）/ 终点 C」的圆走，脚踝走空间圆弧（半径约 0.78 m）；只在两端减速，最低点最快；
  骨盆随弧转（A 30° → B 10° → C −25°）。抬起 / 落回沿同一条弧接到下垂。起点、终点、直腿绷脚背、8 s 循环、机位、墙不变；其余 3 个动作 spec / 配方逐字节不变。
- 沙箱自检（V5，stride 3）29/29 通过：起点方位 −60°、屈髋 73.9°、内收 27.4°；终点方位 80°、外展 52.0°；腿/脚离墙最近 104 mm（原 22.7）；大腿网格重叠 19.6 mm（逐帧最大 20.5，限 25）；
  摆动脚最低 −0.2 mm（落回轻点地，扫腿最低处鞋底离地约 48 mm）；ROM 预检与 c630af2 相同（OK）。
- 圆润度（脚踝，逐帧 1/30 s，扫腿 1.3–2.5 s）：相邻位移方向最大转角 83.4° → 7.2°；曲率 1.05–107 m⁻¹ → 1.22–1.37 m⁻¹（恒定 ≈ 圆）。
- 样片任务卡 `cards/samples-5562c4b.md`（RENDER `5562c4b`，`--only t-wall-leg-arc-swing`）。`--final` 不接受 `--only`，正式渲染会 4 个动作全出（另 3 个内容不变）。

## 样片渲染（Windows 本机渲染机）
- 第一轮：任务卡 `cards/samples-c9c872e.md`（RENDER `c9c872e`，4 个动作，已出片，开哥 23:22 / 23:43 看过）。
- **第二轮（当前）**：任务卡 `cards/samples-c630af2.md`（RENDER `c630af2` = 内容提交 c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9；8181a89 + 只改注释，8181a89 的卡已作废、改名为本卡），**只重出改过的 3 个**：
  t-wall-leg-arc-swing、t-high-plank-back-kick、t-prone-straight-leg-raise（`--only`）；glute-max-A-straight-line 不重出（内容未变，用第一轮样片）。
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git fetch origin; git checkout codex/flare-warmup-r4; git pull --ff-only
node tools/flare-warmup-r4/produce.mjs --only t-wall-leg-arc-swing,t-high-plank-back-kick,t-prone-straight-leg-raise
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-27_flare-warmup-r4_c630af2`，样片 `<out>\samples\<id>.720.mp4`，总览推孤立分支 `qa/flare-warmup-r4`；视频、母帧、PNG 不进 Git。
- 正式渲染（开哥审过同一 RENDER 的样片之后另发卡）：`--final`（4 个动作一次跑完，QA 推 `qa/flare-warmup-r4-final`）。
