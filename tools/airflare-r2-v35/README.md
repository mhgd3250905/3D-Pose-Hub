# Air Flare（breaking-airflare）r2-v35：首页永续循环成片 + 循环轨道 motionTrack.loop（只切 dev）

依据：开哥本人 2026-11-29 19:13（主聊天，看过高清循环样片 airflare-loop-sample-r1）：「我觉得很棒，很不错，可以直接替换过去」。本批只到 dev；beta / stable 仍 r2-v32（另定）。

- **不重渲**：成片用开哥看过的那次样片渲染（渲染机 `F:\PoseHub-v3\runs\2026-11-29_airflare-loop-sample`，`tools/airflare-loop/render-airflare-loop.mjs` @8dc6163f）。
  该脚本本来就写正式的 `masters/` 与 `packages/breaking-airflare/v5-toon/`（同 r2-v34 的 merge-shadow.py + compose.py），QA 的 1 遍 mp4 就是从成片包原样拷出的；
  `publish/render_check.py` / build 核成片包两个底色 loop mp4 的 SHA = QA 分支 `qa/airflare-loop-sample` @8e152d75 里开哥看过的文件（light `914edc3b…`、dark `441cc009…`），
  外加母帧清单（1080 / 30、124 帧、循环轨道 a9226989、封面 61）、渲染页实际加载的定稿身体文件、裆部两层逐帧生效。目录不能用时才走 PUBLISH 卡附录的备用重渲（`--allow-rerender`）。
- **成片**：循环轨道 `tools/airflare-loop/breaking-airflare-r9f-loop.json`（r9f 轨道帧 246–493 两圈，248 帧 @120，第 248 帧 ≡ 第 0 帧）0.5x → 124 帧 4.13 s，首尾无缝。
  封面 = 视频帧 61 = 循环帧 122 = r9f f368（与 r2-v34 成片封面、首启人物图、阶段封面 loop2 同一姿态；关节局部旋转与 r9f f368 相同，整体朝向因腾空闭合修正多转约 15°）。
- **目录**（只改 breaking-airflare）：`files.video / cover / thumbnail` → `media/breaking-airflare/r2-v35/`；`rhythm` frames 124 / durationSeconds 4.1333 / coverFrame 61（目录没有循环标志的约定，不加新键）；
  source（renderScript / track = 循环轨道 / mediaSet / window）、revision / mediaRevision / packRevision、repairReason、trainingSemantics.batchId / evidence 换新；
  `motionTrack` 其余键（r9f 全长轨道、13 个教学标记、5 阶段分段、阶段封面、首启图、phases、videoMapping）一个字节都不改 → AF App 的阶段播放照旧；
  **新增 `motionTrack.loop`**（放在最后）：循环轨道收据（path / downloadUrl / bytes / sha256 / contentType / fps / frames，与 motionTrack 本体同一套文件键，App 用 `PoseHubPackFile.fromJson` 读）+
  来源区间、帧对应、闭合方法、接缝质量、循环轨道自带 phases、成片映射 `videoMapping`（124 帧，k = 循环帧 2k）。对象 `pack/r2-v1/media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json` = 仓库原字节。
  注意：`motionTrack.videoMapping`（330 帧）按约定不改，描述的是 r9f 全长 0.5x（r2-v33 / v34 成片）；r2-v35 的 `files.video` 对应 `motionTrack.loop.videoMapping`。
  `mediaDistribution.motionTrackFiles` 2 / `motionTrackBytes` = r9f + 循环轨道。
- **plans**：共享 dev 仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用、不重传（min_catalog_pack r2-v34 ≤ r2-v35，SDK 放行）。
- **指针**（`publish/POINTER-R2-V35-DEV.md`）：共享 `pack/channels/dev.json` 与 AF `pack/channels/af-plans/dev.json` 依次 If-Match 覆盖，都只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at；
  回滚 = 写回切换前原文；beta / stable 与 af-plans/beta、stable（404）不动。
- **卡**（依次）：`publish/PUBLISH-R2-V35.md`（核样片目录 → 导出 3 个 → build → 本地预检 → 上传 8 个对象 → 线上核对；不切指针）→ `publish/POINTER-R2-V35-DEV.md`。
- 沙箱已核：`publish/test_publish.py` 全过；六版 SDK（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）用 `publish/af35_catalog_check.dart` 解析夹具 r2-v35 目录（含 motionTrack.loop）全部 problems []；
  `publish/sandbox/af35plans_sdk_check.dart`（SDK bc1055e8）：AF 指针预览可解析、af-plans-r1 在 r2-v35@1.0.2 / 1.0.3 放行、r2-v33 拦住；三个 flutter 预检文件 `dart analyze` 无问题（flutter test 在渲染机跑）。
