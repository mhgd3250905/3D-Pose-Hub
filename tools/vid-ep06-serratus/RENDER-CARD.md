# 渲染卡：Breaking 科普 EP.06「俯卧撑+」素材整段 6 段（N1/N2/N3 × side/q34，6 秒一节可循环）+ 关键点 + 交付到本分支 `deliver/ep06-serratus/`

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴回派任务的话题，@hark-sk。

## 红线
- 只出片 + 关键点，交付只**新增** `deliver/ep06-serratus/` 下的文件，提交并推到 `hark/vid-ep06-serratus`（脚本自己做；同名路径已存在且内容不同会自动停下，不覆盖、不删除）。
- 不合并、不推 main、不打 tag、不发 Release、不上传任何媒体到 R2/云盘、不发布 pack、不切任何指针（dev/beta/stable 都不动）、不动 App 包。
- 只写新目录 `F:\PoseHub-v3\runs\2026-12-07_vid-ep06-serratus`；不删除 `F:\PoseHub-v3\runs\` 下任何东西（半成品只会被**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染；串行，一次一条命令，不另开窗口并行。PowerShell 每条命令写在一行。
- 同一个问题第二次出现（包括按本卡重试一次之后），立即停下回报。

## 第一步：Git 基线核对
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout hark/vid-ep06-serratus
git pull --ff-only
git rev-parse HEAD
git rev-parse origin/hark/vid-ep06-serratus
```
- `git status` 有输出（未提交改动）→ 停下，贴出来。
- 两个 `rev-parse` 必须完全相同，且等于派单消息里的 40 位 SHA；不同就停下。
- 渲染内容提交（`produce.mjs` 里的 `RENDER`）= `d3f1950ba6dbaded654f19fffa8fe20276c7e013`；HEAD 是它之后只加了本卡 / 改了 `produce.mjs` 的提交，正常。基线 = main `9626344`（预检逐字节比对）。
- python 要带 numpy + Pillow（不叫 `python` 时先 `$env:PYTHON="<python.exe 路径>"`）；PATH 上要有 `ffmpeg`；需要 Vite（脚本按 `drill-anim/config.json` 的端口自己起、结束自己关；端口被别的工作树占用会拒绝并提示换端口）。

## 第二步：渲染 + 关键点 + 合成 + 交付（一条命令）
```powershell
node tools/vid-ep06-serratus/produce.mjs
```
- 不要加 `--out`、`--only`、`--no-push`、`--sandbox`、`--size`。
- 串行做：6 套母帧（1080，各 181 帧 = 0..180，第 180 帧 = 第 0 帧）
  `vid-ep06-pushup-plus-side` → `vid-ep06-pushup-plus-q34` → `vid-ep06-pushup-sag-side` → `vid-ep06-pushup-sag-q34` → `vid-ep06-plus-kneel-side` → `vid-ep06-plus-kneel-q34`
  （渲染器 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`，main 原文件；母帧日志 6 分钟无输出 / 单套 25 分钟会自动关掉重试一次）
  → 6 套关键点（`tools/vid-ep06-serratus/keypoints-v5r2.mjs`，不出图，日志没有逐帧输出属正常，看门狗 25 分钟）
  → 合成 6 段 mp4：**720×1440，30 fps，H.264 yuv420p，上半 720×720 RGB（直通色）/ 下半 720×720 alpha 灰度，透明底，180 帧可循环**；N1/N2 同机位共用一个取景窗（cropGroup），逐帧对齐
  → 提交并推送交付。
- 中途断电/重启/卡死：重做第一步，再跑同一条命令，已完成的母帧和关键点会跳过。
- Vite 504（某个日志 `F:\PoseHub-v3\runs\2026-12-07_vid-ep06-serratus\_run\logs\<id>.log` 或 `<id>.kp.log` 里有 `504` / `Outdated Optimize Dep` / `Failed to fetch dynamically imported module`）：**只重试一次**：
```powershell
Remove-Item -Recurse -Force runtime\node_modules\.vite
node tools/vid-ep06-serratus/produce.mjs --vite-force
```
  再出现就停下，贴最后一行 JSON。

## 输出（脚本推送后都在分支 `hark/vid-ep06-serratus` 上）
| 路径 | 内容 |
|---|---|
| `deliver/ep06-serratus/clips/<clip>.mp4` | 6 段：`vid-ep06-pushup-plus-{side,q34}`、`vid-ep06-pushup-sag-{side,q34}`、`vid-ep06-plus-kneel-{side,q34}` |
| `deliver/ep06-serratus/keypoints/<clip>.keypoints.json` | 逐帧 2D 像素坐标（与成片上半 RGB 同坐标系）：upperBack（两肩胛之间 = V5 torso 骨）、neck、head、左右肩/腕/髋/膝/踝 |
| `deliver/ep06-serratus/index.json` | 每段 id、帧数、尺寸、fps、机位、sha256、cropGroup、提交号 |
| `deliver/ep06-serratus/qa/` | selfcheck.json、clips-overview.jpg、run.json、progress.log |
本机还留：`F:\PoseHub-v3\runs\2026-12-07_vid-ep06-serratus\clips\`（同一批 mp4 + json）、`...\preview\<clip>.light.mp4`（浅色底预览，只给人看）。

## 回报
在派任务的话题回复 @hark-sk，正文 =「EP.06 俯卧撑+ 素材」+ 最后一行 JSON 里 `report` 字段原文（含每段帧数、sha256、交付提交）。按退出码：
- `0` 全部完成（含交付推送）。
- `3` 个别失败：照抄 `report`，再贴 `...\_run\compose.log` 最后 20 行。
- `4` 交付推送失败（片段本身没问题）：附 `report` 里「交付推送失败」后的原文；不要手动推、不要改分支。
- `1` 预检拒绝，没渲染：贴最后一行 JSON，停下。

## 时间轴（给剪辑；帧 = 成片帧，30 fps）
| 片段 | 段落 |
|---|---|
| N1 / N2（逐帧相同，只有 3.1–5.5 s 不同） | 0–0.3 s 顶端静止；0.3–1.5 s 下放；1.5–1.6 s 底部；1.6–2.8 s 推起；2.8–3.1 s 顶端静止；**3.1–3.9 s N1 推开 / N2 塌肩**；**3.9–4.9 s 停住（定格取 f132 = 4.4 s）**；4.9–5.5 s 回中立；5.5–6.0 s 静止 |
| N3 | 2 次 × 3 s：0–0.5 s 停在推开拱背；0.5–1.5 s 塌下；1.5–2.0 s 停在塌肩；2.0–3.0 s 推开；3.0 s 起重复 |

## 看样重点（回报后 Hark 抽查，渲染机不用判断）
- N1 顶端：两肩胛之间上背明显拱高，胸椎微拱；N2 顶端：胸口塌在两肩之间、肩耸向耳朵；两段同机位同取景，手、脚、骨盆、垫子位置完全一致。
- 全程肘在顶端锁直，头颈与上身成一直线，腰不塌、臀不撅。
- 抽 N2 f150（4.97 s，回中立途中）与 N3 f36（1.2 s，塌下途中）腋下/肩前有无上臂压进胸口的折痕（沙箱读数 53–67 mm，480 px 下看不到）。
