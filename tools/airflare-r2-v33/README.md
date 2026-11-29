# Air Flare（breaking-airflare）换轨 r9f + 分段 → 新 pack r2-v33（只切 dev）

- 轨道：`tools/v5/breaking/release/breaking-airflare-r9f.json` = 预览 https://af-crotch-preview.294851575.workers.dev/anim/breaking-airflare-r9f.json 的原字节
  （686,997 B，SHA-256 `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`，md5 `206a21c0…`，661 帧 @120 fps，id breaking-airflare）。本分支首次提交，**姿势、字节都不改**。
- 授权：hark-mhgd 转述开哥 2026-11-29 12:26 锁定 AF 角度（13 个教学标记、5 段分段帧号）、12:28 把 AF 交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权（开哥本人 2026-11-27 23:42）。本批只切 dev。
- 卡（依次）：`publish/RENDER-AIRFLARE-R9F.md`（渲染，`render-airflare-r9f.mjs`）→ `publish/PUBLISH-R2-V33.md`（导出 → build → 六版 + 四版本地预检 → 上传 8 个对象 → 线上核对；不切指针）
  → `publish/POINTER-R2-V33-DEV.md`（只切 dev，每步六版目录 + 四版 plans 线上预检，不过只回滚 dev 并停）。

## 标记 / 分段怎么存（SDK 兼容结论）
与 r2-v30 相同：目录里 breaking-airflare 的 `motionTrack` 只放**元数据 + 引用**（`path` / `downloadUrl` / `bytes` / `sha256`），轨道 JSON 是单独上传的对象
`pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json`（= r9f 原字节）。所以 13 个标记（`motionTrack.markers`，键同 r2-v30）、
新增的分段（`motionTrack.segments`，`airflare-segments@1`：`phases[] = {phaseKey, nameZh, nameEn, segments[] = {lap, startFrame, endFrame, coverFrame}}`，帧号单位 = 轨道帧 120 fps）
和 `revision: r9f` 都只写在目录里，轨道文件一个字节都不加；App 下载轨道后按 `sha256` 核对仍是 r9f 原字节。
SDK（0.8.0 … 1.0.4）没有 motionTrack 的模型：不认识的键原样留在 `action.raw`，`segments` 多一层嵌套也一样；AF 仍是「训练说明待补」（不进动作库 / AI 教练 / 训练播放器）。
沙箱用 `publish/af33_catalog_check.dart` 对六版逐一解析 r2-v33 夹具目录：全部通过，并按 App 读法从 `raw['motionTrack']` 读出 13 个标记与 8 段。

## 成片
`render-airflare-r9f.mjs` = r2-v30 的 `render-airflare.mjs` 改 4 处（r9f 轨道、0.5x 帧数 330、封面固定视频帧 184 = 轨道帧 368（开哥 loop2「推地腾空」第 2 圈 coverFrame）、QA 分支 `qa/airflare-r2-v33`），
渲染页 / 模型 / 合成 / 打包不变（V5 日漫画风，无 crotchfix，同 r2-v30）。
