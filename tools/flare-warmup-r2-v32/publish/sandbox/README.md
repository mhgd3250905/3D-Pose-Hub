# 沙箱核对（hark-sk 用；渲染机不用跑）

flutter test 在 hark-sk 沙箱里起不来（引擎报错），所以上传前在沙箱用纯 Dart 方式核 SDK 读法（与 r2-v31 同法）：

1. `../catalog32_check.dart`：依赖 SDK 根包 ugk_coach（六版各一份：`git archive <commit> lib pubspec.yaml`），
   `dart run bin/catalog32_check.dart <base-r2-v31> <build 输出> <base-plans-r5> <sdk>`。
   核目录两步解析、AI catalog、只有 t-wall-leg-arc-swing 变且只变成片相关字段、语音沿用，以及 plans r5 里每个 drill 都在 r2-v32 的 AI catalog、
   这一项 voiceCue = 目录主要领、r2-v32 ≥ min_catalog_pack r2-v31。
2. `plans32_sdk_check.dart`：SDK 的 plans 解析代码（bc1055e8 的 pose_hub_plan_pack.dart / plan_voice / catalog_channel；plan_pack、plan_voice、updater
   在 e23f3ba0 / 5570c93b / e43d3832 / bc1055e8 四版逐字节相同，只有 poseHubCatalogSdkVersion 不同）复制到临时包 `lib/v/`（同 r2-v31 的 plans31_sdk_check），
   `dart run bin/plans32_sdk_check.dart <flare-plans-r5> <flare-plan-voice-r4 manifest> <r2-v32 pointer-preview.json>`：核指针 plans 原样可解析、
   isCompatible：r2-v32@1.0.2 / 1.0.3 放行、r2-v30 拦住、SDK 1.0.1 拦住。
3. `warmup32_preflight_test.dart` / `plans32_preflight_test.dart` 在沙箱只做 `dart analyze`（1.0.4 worktree，No issues found）。

渲染机上的正式核对是 `../warmup32_preflight_test.dart` 与 `../plans32_preflight_test.dart`（flutter test，走真实 PoseHubCatalogUpdater）。
