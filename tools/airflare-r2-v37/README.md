# Air Flare（breaking-airflare）r2-v37：AF dev 掌根形变包 af-dev-r5-r1（`motionTrack.deformation`，追加上传 26 个文件，只切 dev）

依据：hark-mhgd 2026-11-29 派给 hark-sk（AF 相关由 hark-mhgd 派的要求视同开哥授权，开哥 2026-11-27 23:42）。本批只到 dev；beta / stable 仍 r2-v32（另定）。

- **来源**：Codex-3D-PoseHub 交付的 `codex/body-deform-r1` @ `cdee0a13d0a9979ae779ed90cd4619441328e6fb`，目录 `tools/body-deform-r1/af-dev-r5-r1/`（`manifest.json` dba7590a…，26 个文件 7,842,318 B）。
  build 用 `git cat-file blob cdee0a13:<路径>` 取原字节（与检出 / CRLF 无关），并三方互核：git 字节 = manifest.files = 本分支 `publish/airflare-r2v37-fields.json` 写死的清单；
  `af-r5-deformation.json` 引用的 24 个文件（model / hair / outline / entrypoint / runtimeModules / solver / topology / full / loop）都在清单里且描述一致；清单 = 这些引用 + 描述本身 + `integration.md`。
  包里 `full.source` = 线上 r9f 轨道（5cdead11…）、`loop.source` = 线上 r2-v35 循环轨道（a9226989…）的同一字节（新键下各传一份）。`manifest.json`、`SHA256SUMS`、`qa/` 不上传。
- **唯一改动**：`breaking-airflare` → `motionTrack` 最后加 `deformation`（= manifest `catalogExample.addition` 原样）：
  `{"path": "media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json", "bytes": 7306, "sha256": "a254e2a4…", "assetName": "af-r5-deformation.json", "contentType": "application/json", "downloadUrl": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json", "status": "ready"}`。
  形状 = `files.cover` 去掉图片才有的 width / height / alpha、加 `contentType`（同 `motionTrack.loop`）；path 从 `pack/r2-v1/` 起算、downloadUrl = baseUrl + path（与循环轨道同一引用方式）。
- **其余全部 = r2-v36**：299 个动作逐字节不变；AF 的 files / rhythm / revision / packRevision / motionTrack 其余键（含 `loop.segments`）逐字节不变；semantic catalog、voiceCommon、sourceRuns、`mediaDistribution` 计数不变。
  顶层只改 `pack` / `id` / `previousPack` / `sourceCommit` / `mediaDistribution.version` / `mediaDistribution.note`。强核：删掉 deformation、换回这几项 → 字节 = 线上 r2-v36 `catalog.json`（35ac636c…，6,317,014 B）。
- **上传**（只追加，存在性检查，不覆盖、不删除）：形变包 26 个 `pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r5-r1/<包内路径>`（Content-Type 用 manifest 的值：glb `model/gltf-binary`、wasm `application/wasm`、mjs `text/javascript` 等；`af-r5-deformation.json` 最后传）
  + `pack/r2-v37/` 的 4 个目录文件（`catalog.json`、`catalog/catalog.json` = r2-v36 原字节、`report.json`、`media-receipts.json` = 26 条收据）。
- **plans**：共享 dev 仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用、不重传（min_catalog_pack r2-v34 ≤ r2-v37）。
- **指针**（`publish/POINTER-R2-V37-DEV.md`）：共享 `pack/channels/dev.json`（现 9bc3b43d…，r2-v36 + flare-plans-r5）与 AF `pack/channels/af-plans/dev.json`（现 12530e84…，r2-v36 + af-plans-r1）依次 If-Match 覆盖，
  都只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at；回滚 = 写回切换前原文；beta / stable（ed8e6443…，r2-v32）与 af-plans/beta、stable（404）不动，脚本每步都核。
- **卡**（依次）：`publish/PUBLISH-R2-V37.md`（Git 基线 + fetch 形变包分支 → 自测 / 快照 → build → 本地核对 + 11 个本地 SDK 预检 → 上传 30 个 → 线上核对；不切指针）→ `publish/POINTER-R2-V37-DEV.md`。
- **SDK 兼容**：旧 SDK 没有 typed deformation 读取器，只把它当原始 JSON 留在 `action.raw`。沙箱用 `publish/af37_catalog_check.dart` 在六版 SDK（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）解析 r2-v36 基线与 r2-v37：
  全部 300 / 300、只 AF 变且只变 motionTrack、AF 成片 / 封面 / 缩略图 / 可用状态不变、`PoseHubPackFile.fromJson(deformation)` 读出同一 path / bytes / sha / downloadUri、形变包 24 个引用文件本地字节对、problems []。
  三个 flutter 预检文件在 SDK bc1055e8 下 `dart analyze` 无问题（flutter test 沙箱跑不了，在渲染机跑；预检里加了 `parsedActions` / `baseParsedActions` = 300 的硬判定）。
