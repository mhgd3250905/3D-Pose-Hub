# Air Flare（breaking-airflare）r2-v38：AF dev 形变包 af-dev-r5-r1 → af-dev-r6-r1（`motionTrack.deformation` 换值，追加上传 36 个文件，只切 dev）

依据：hark-mhgd 2026-11-29 派给 hark-sk（AF 相关由 hark-mhgd 派的要求视同开哥授权，开哥 2026-11-27 23:42）。本批只到 dev；beta / stable 仍 r2-v32（另定）。

- **来源**：Codex-3D-PoseHub 交付的 `codex/body-deform-r1` @ `be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6`，目录 `tools/body-deform-r1/af-dev-r6-r1/`（`manifest.json` 14,503 B eb0b0e4c…，36 个文件 8,377,640 B；`SHA256SUMS` c47aed76…）。
  build 用 `git cat-file blob be1f8fa4:<路径>` 取原字节（与检出 / CRLF 无关），并四方互核：git 字节 = manifest.files = SHA256SUMS = 本分支 `publish/airflare-r2v38-fields.json` 写死的清单；
  `af-r6-deformation.json` 引用的 29 个不同文件（model / hair / outline / entrypoint / runtimeModules 16 / solver / topology / full / loop / appearance.surface·layout·shader·installer·decoder）都在清单里且描述一致；
  清单 = 这些引用 + 描述本身 + `integration.md` + `runtime/vendor/` 5 个许可 / NOTICE。`manifest.json`、`SHA256SUMS`、`.gitattributes`、`qa/` 不上传。
- **与 r5 包（r2-v37 已上传）**：20 个同路径同字节（12 个 assets：模型 / 头发 / 描边 / solver / topology / full·loop 源轨与辅助骨轨；runtime outline / rig / toon / v31×5），
  5 个改了（integration.md、runtime/index / r7 / resources / track.mjs），11 个新增（af-r6-deformation.json、assets/af-r6-surface.zst、runtime/appearance×3、runtime/vendor×6）。
  按 hark-mhgd 指示，36 个文件全部在新前缀下各传一份；r5 的 26 个对象留在线上不动。
- **对象前缀**：`pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/`（hark-mhgd 指定）。manifest 的 `publication.proposedObjectKeyPrefix` / `catalogExample` 建议的是 r2-v37 前缀，不用；
  build 核 `catalogExample` 把 `/r2-v37/af-dev-r6-r1/` 换成 `/r2-v38/af-dev-r6-r1/` 后 = 写死描述。`af-r6-deformation.json` 的 `pathBase` = `packageRoot`，里面只有包内相对路径（无 URL、无 pack 前缀），换前缀不影响，包内字节一个不改。
- **唯一改动**：`breaking-airflare` → `motionTrack.deformation` 原位从 r5 描述（`media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json`，7306 B，a254e2a4…）换成：
  `{"path": "media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b", "assetName": "af-r6-deformation.json", "contentType": "application/json", "downloadUrl": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "status": "ready"}`
  （键与顺序同 r5，仍是 motionTrack 最后一个键）。
- **其余全部 = r2-v37**：299 个动作逐字节不变；AF 的 files / rhythm / revision / packRevision / motionTrack 其余键（含 `loop.segments`）逐字节不变；semantic catalog（562bdf67…，不带 motionTrack）、voiceCommon、sourceRuns、`mediaDistribution` 计数不变。
  顶层只改 `pack` / `id` / `previousPack` / `sourceCommit` / `mediaDistribution.version` / `mediaDistribution.note`。强核：deformation 换回 r5 描述、换回这几项 → 字节 = 线上 r2-v37 `catalog.json`（ae022a91…，6,318,323 B）。
- **上传**（只追加，存在性检查，不覆盖、不删除）：形变包 36 个（Content-Type 用 manifest 的值；本批新出现 `application/zstd`（surface 表）与 `text/plain`（3 个许可）；`af-r6-deformation.json` 最后传）
  + `pack/r2-v38/` 的 4 个目录文件（`catalog.json`、`catalog/catalog.json` = r2-v37 原字节、`report.json`、`media-receipts.json` = 36 条收据）= 40。
- **plans**：共享 dev 仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用、不重传（min_catalog_pack r2-v34 ≤ r2-v38）。
- **指针**（`publish/POINTER-R2-V38-DEV.md`）：共享 `pack/channels/dev.json`（现 a086ba84…，r2-v37 + flare-plans-r5）与 AF `pack/channels/af-plans/dev.json`（现 dad9b4e1…，r2-v37 + af-plans-r1；2026-11-30 00:11 CST 读）依次 If-Match 覆盖，
  都只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at；回滚 = 写回切换前原文；beta / stable（ed8e6443…，r2-v32）与 af-plans/beta、stable（404）不动，脚本每步都核。
- **卡**（依次）：`publish/PUBLISH-R2-V38.md`（Git 基线 + fetch 形变包分支 → 自测 / 快照 → build → 本地核对 + 11 个本地 SDK 预检 → 上传 40 个 → 线上核对；不切指针）→ `publish/POINTER-R2-V38-DEV.md`。
- **SDK 兼容**：旧 SDK 没有 typed deformation 读取器，只把它当原始 JSON 留在 `action.raw`。沙箱用 `publish/af38_catalog_check.dart` 在六版 SDK（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）解析 r2-v37 基线与 r2-v38：
  全部 300 / 300、只 AF 变且只变 motionTrack、AF 成片 / 封面 / 缩略图 / 可用状态不变、基线 deformation 是 r5、`PoseHubPackFile.fromJson(deformation)` 读出同一 path / bytes / sha / downloadUri、形变包 29 个引用文件本地字节对、problems []。
  三个 flutter 预检文件在 SDK bc1055e8 下 `dart analyze` 无问题（flutter test 沙箱跑不了，在渲染机跑）。
- **AF App 注意**（integration.md 原话：「单纯让旧读取器接收新的 descriptor URL 会在版本检查处返回 null」）：AirFlare-App 8835a619 的 r5 读取器只认 `version` af-dev-r5-r1；
  dev 切到 r2-v38 后，没有 r6 读取器的 AF 构建读到 r6 描述会返回 null，拿不到 r5 掌根形变（integration.md：底座缺件时按已有策略回到内置 V5）。何时切 dev 由 hark-mhgd 定。
