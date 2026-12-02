# 沙箱核对（hark-sk 用；渲染机不用跑）

flutter test 在 hark-sk 沙箱里起不来（引擎报错），所以上传前在沙箱用纯 Dart 方式核 SDK 读法（与 r2-v32 同法）：

1. `../af33_catalog_check.dart`：依赖 SDK 根包 ugk_coach（六版各一份：0.8.0 036b5fcd / 1.0.1 85b57fda / 1.0.2 e23f3ba0 / 1.0.3 5570c93b / 1.0.3-detail e43d3832 / 1.0.4 bc1055e8），
   `dart run bin/af33_catalog_check.dart <base-r2-v32> <build 输出> <base-plans-r5> <sdk>`。
   核目录两步解析（catalog_invalid / semantic_invalid）、AI catalog（AF 不在里面）、只有 breaking-airflare 变且只变允许字段、新成片 3 个，
   并按 App 读法从 `raw['motionTrack']` 读出 r9f 轨道引用、13 个标记、5 段 8 节分段；plans r5 的 drill 都在 r2-v33 AI catalog、r2-v33 ≥ min_catalog_pack r2-v31。
   反例（去掉 AF 的 files.thumbnail）0.8.0 与 1.0.4 都报 `breaking-airflare must declare video, cover and thumbnail`（解析器确实在严格校验）。
2. `plans33_sdk_check.dart`：SDK 的 plans 解析代码（bc1055e8 的 pose_hub_plan_pack.dart / plan_voice / catalog_channel）复制到临时包 `lib/v/`（同 r2-v32 的 plans32_sdk_check），
   `dart run bin/plans33_sdk_check.dart <flare-plans-r5> <flare-plan-voice-r4 manifest> <r2-v33 pointer-preview.json>`：核指针 plans 原样可解析、
   isCompatible：r2-v33@1.0.2 / 1.0.3 放行、r2-v30 拦住、SDK 1.0.1 拦住。
3. `af33_preflight_test.dart` / `plans33_preflight_test.dart` 在沙箱只做 `dart analyze`（0.8.0 / 1.0.1 只 af33；1.0.4 两个都分析：No issues found）。

渲染机上的正式核对是 `../af33_preflight_test.dart` 与 `../plans33_preflight_test.dart`（flutter test，走真实 PoseHubCatalogUpdater）。
