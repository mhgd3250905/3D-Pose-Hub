# Air Flare（breaking-airflare）进新 pack r2-v30

- 动作：PR #45（`codex/breaking-moves-pr` @ `091e9057`）`tools/v5/breaking/release/breaking-airflare.json` 定稿 r7，621 帧 @120 fps，三圈；本分支逐字带入，**不改**。
- 授权：hark-mhgd 2026-11-27 23:40 转述开哥同意发布（含切三渠道）；开哥本人 23:42 主聊天授权。
- 卡：`publish/PUBLISH-R2-V30.md`（渲染 → 导出 → build → 六版本地预检 → 上传 → 线上核对；不切指针）→ `publish/POINTER-R2-V30.md`（dev → beta → stable 依次切，每步六版线上预检，不过只回滚当前渠道并停）。

## 目录条目怎么登记（SDK 兼容结论）
SDK（`ugk_coach` 的 `PoseHubAppTestCatalog`，updater 下载新目录后就用它解析）对**每个**动作硬性要求 `files` 恰好有 `video / cover / thumbnail`（0.8.0 要求恰好这三个键；
1.0.1+ 还允许 `themes` / `standing`），否则整份目录 `catalog_invalid`，所有用户停在 r2-v29。SDK 现有版本**没有**轨道 / 标记 / 骨架字段，也不认识它们 ——
但不认识的键会原样留在 `action.raw`。所以：
1. 成片必须有 → `render-airflare.mjs` 用 V5 出 video / cover / thumbnail（与托马斯 / 2000 同一渲染页）。
2. 训练定义没有 → `trainingDefinitionComplete=false`（SDK 的「训练说明待补」）：所有版本都解析通过，不进动作库 / AI 教练 / 训练播放器。
3. 轨道 + 教学标记 → 新键 `motionTrack`（App 读 `catalog.tryGet('breaking-airflare').raw['motionTrack']`，按 `downloadUrl` 下载轨道 JSON 并核 `sha256`）。

沙箱用 `publish/airflare_catalog_check.dart` 对 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4 六版逐一解析夹具目录：全部通过；
反例（不给成片、或把轨道塞进 `files`）抽测 0.8.0 与 1.0.4 都报 `breaking-airflare must declare video, cover and thumbnail`。
