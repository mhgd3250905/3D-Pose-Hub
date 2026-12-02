# Air Flare（breaking-airflare）r2-v36：首页进度条 6 段（`motionTrack.loop.segments`，只改目录，只切 dev）

依据：hark-mhgd 2026-11-29 20:40（飞书）定「6 段等宽，标签循环1/2/3 轮转」—— 开哥 20:38 要求 AF 首页进度条跟托马斯一样均匀分段。AF 相关由 hark-mhgd 派的要求视同开哥授权（开哥 2026-11-27 23:42）。
本批只到 dev；beta / stable 仍 r2-v32（另定）。

- **只改目录、没有新媒体对象**：不渲染、不导出；成片 / 循环轨道 / r9f 轨道 / 阶段封面 / 首启图仍是线上 r2-v35 / r2-v34 / r2-v33 对象，目录里的地址一个字节不改。
- **唯一改动**：`breaking-airflare` → `motionTrack.loop` 最后加 `segments`（格式同 `motionTrack.segments` 的 `airflare-segments@1`，但 unit = `loopTrackFrame`，fps 120，frames 248，revision `r9f-loop-r1`，`display` `equal-width`）。
  按循环成片的播放顺序列 6 段（循环帧 i ↔ r9f 帧 246+i；视频帧 k = 循环帧 2k）：

  | index | phaseKey | 名称 | startFrame | endFrame | coverFrame | 说明 |
  |---|---|---|---|---|---|---|
  | 0 | loop3 | 循环3 右手单撑接回 | 18 | 58 | 58 | = r9f loop3 圈1 264–304，封面 304−246 |
  | 1 | loop1 | 循环1 左手单撑 | 58 | 102 | 102 | = r9f loop1 圈2 304–348，封面 348−246 |
  | 2 | loop2 | 循环2 推地腾空 | 102 | 142 | 122 | = r9f loop2 圈2 348–388，封面 368−246（= 成片封面） |
  | 3 | loop3 | 循环3 右手单撑接回 | 142 | 180 | 180 | = r9f loop3 圈2 388–426，封面 426−246 |
  | 4 | loop1 | 循环1 左手单撑 | 180 | 226 | 203 | r9f 426–472（r9f 没有这一圈的分段）→ 封面取中点 |
  | 5 | loop2 | 循环2 推地腾空 | 226 | 266 | 246 | **跨接缝**：`wraps` true，`parts` [[226,248],[0,18]]（= 226→248≡0→18）；封面取中点 |

  每段都带 `wraps` 与 `parts`（不跨接缝的段 `parts` 只有一截），SDK / App 可统一按 `parts` 判断，或用 `(帧 − startFrame) mod 248 ≤ endFrame − startFrame`。
  `boundary` / `seam` / `displayRule` 三段文字写明读法；`source` = 「hark-mhgd 2026-11-29 20:40 定：6 段等宽，标签循环1/2/3 轮转（开哥 20:38 要求首页进度条跟托马斯一样均匀分段）」。
  `build_r2_v36.py` 每次重核：段 0–3 换算 r9f = `motionTrack.segments` 里同 phaseKey 的段、段 4 起点 = r9f loop3 圈2 终点；循环轨道锁地标记（loop2 起点 = 双手离地第一帧 102 / 226，loop3 起点右手撑地，loop1 起点双手撑地）。
- **其余全部 = r2-v35**：299 个动作逐字节不变；AF 的 files / rhythm / revision / packRevision / source / trainingSemantics / motionTrack 其余键 / motionTrack.loop 其余 22 个键逐字节不变；semantic catalog、voiceCommon、sourceRuns、latestOverrides 不变。
  顶层只改 `pack` / `id` / `previousPack` / `sourceCommit` / `mediaDistribution.version` / `mediaDistribution.note`。强核：删掉 segments、换回这几项 → 字节 = 线上 r2-v35 `catalog.json`（aca34511…，6,312,521 B）。
- **上传**：只有 `pack/r2-v36/` 的 4 个目录文件（`catalog.json`、`catalog/catalog.json` = r2-v35 原字节、`report.json`、`media-receipts.json` = `[]`）；R2 只追加、不删除。
- **plans**：共享 dev 仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用、不重传（min_catalog_pack r2-v34 ≤ r2-v36）。plans r5 / 口播清单 r4 原字节用 `tools/airflare-r2-v35/publish/base-plans-r5/`。
- **指针**（`publish/POINTER-R2-V36-DEV.md`）：共享 `pack/channels/dev.json`（现 a9e987b6…，r2-v35 + flare-plans-r5）与 AF `pack/channels/af-plans/dev.json`（现 142e8a58…，r2-v35 + af-plans-r1）依次 If-Match 覆盖，
  都只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at；回滚 = 写回切换前原文；beta / stable（ed8e6443…，r2-v32）与 af-plans/beta、stable（404）不动，脚本每步都核。
- **卡**（依次）：`publish/PUBLISH-R2-V36.md`（Git 基线 → 自测 / 快照 → build → 本地核对 + 11 个本地 SDK 预检 → 上传 4 个 → 线上核对；不切指针）→ `publish/POINTER-R2-V36-DEV.md`。
- 沙箱已核：`publish/test_publish.py` 全过（build / verify / pointer 全流程，假线上）；六版 SDK（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）用 `publish/af36_catalog_check.dart` 解析 r2-v36 目录（含 motionTrack.loop.segments）全部 problems []；
  三个 flutter 预检文件在 SDK bc1055e8 下 `dart analyze` 无问题（flutter test 沙箱跑不了，在渲染机跑）。
