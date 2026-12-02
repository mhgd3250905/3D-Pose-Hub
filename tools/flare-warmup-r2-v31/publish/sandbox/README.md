# 沙箱核对（hark-sk 用；渲染机不用跑）

flutter test 在 hark-sk 沙箱里起不来（引擎段错误），所以上传前在沙箱用两种纯 Dart 方式核 SDK 读法：

1. `../catalog31_check.dart`：依赖 SDK 根包 ugk_coach（六版各一份：`git archive <commit> lib pubspec.yaml`），`dart run bin/catalog31_check.dart <base-r2-v30> <build 输出> <sdk>`。
   核目录两步解析、AI catalog（新 4 个都在）、旧 296 个 raw 不变，以及 plans r5 里每个 drill 都在 AI catalog。
2. `plans31_sdk_check.dart`：SDK 的 plans 解析代码（`packages/ugk_trainer_runtime/lib/src/pose_hub/` 里 pose_hub_plan_pack.dart、pose_hub_plan_voice.dart、
   pose_hub_catalog_channel.dart、pose_hub_catalog_io_types.dart、pose_hub_catalog_io_stub.dart，取 bc1055e8；plan_pack / plan_voice 与 1.0.2 e23f3ba0 逐字节相同）
   复制到临时包 `lib/v/`，把 plan_voice 的 `package:path_provider` 换成一个返回临时目录的桩、条件导入换成 io_stub（只影响缓存目录，不影响解析），
   `dart run bin/plans31_sdk_check.dart <flare-plans-r5> <flare-plan-voice-r4 manifest> <pointer-preview.json> <flare-plans-r4> <flare-plan-voice-r3 manifest>`。
   核 PoseHubChannelPlans.fromJson（指针 plans）、PoseHubPlanSnapshot.fromBytes（plans + 口播清单）、isCompatible（r2-v30 拦住、r2-v31 放行、SDK 1.0.1 拦住）、section 原样保留、4 个新项各有自己的录音、r3 的 181 个文件在 r4 里同路径同 SHA。

渲染机上的正式核对是 `../warmup31_preflight_test.dart` 与 `../plans31_preflight_test.dart`（flutter test，走真实 PoseHubCatalogUpdater）。
