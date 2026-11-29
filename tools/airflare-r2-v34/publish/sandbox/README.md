# 沙箱核对（hark-sk 用；渲染机不用跑）

flutter test 在 hark-sk 沙箱里起不来（引擎报错），所以上传前在沙箱用纯 Dart 方式核 SDK 读法（同 r2-v33）：

1. `../af34_catalog_check.dart`：依赖 SDK 根包 ugk_coach（六版：0.8.0 036b5fcd / 1.0.1 85b57fda / 1.0.2 e23f3ba0 / 1.0.3 5570c93b / 1.0.3-detail e43d3832 / 1.0.4 bc1055e8），
   `dart run bin/af34_catalog_check.dart <base-r2-v33> <build 输出> <base-plans-r5> <sdk> <af-plans.json>`：目录两步解析、AI catalog（AF 不在里面）、只有 breaking-airflare 变且只变允许字段、
   新成片 3 个、按 App 读法从 `raw['motionTrack']` 用 `PoseHubPackFile.fromJson` 读出 5 个 phaseCovers（键 = segments coverFrame）与 onboardingFigure、轨道仍是 r2-v33 的 r9f 对象；
   flare-plans-r5 与 af-plans-r1 的 drill 都在 r2-v34 AI catalog。2026-11-29 用夹具 build 输出（catalog b4359649…）六版都 exit 0、problems []。
2. `af34plans_sdk_check.dart`：SDK bc1055e8（= AirFlare-App 锁的版本）的 plan pack / plan voice / catalog channel 源码复制到临时包 `lib/v/`（同 r2-v33 的 plans33_sdk_check），
   `dart run bin/af34plans_sdk_check.dart <af-plans.json> <flare-plan-voice-r4 manifest> <pointer-preview-af.json> <pointer-preview.json>`：
   AF 指针 `PoseHubCatalogPointer.fromBytes` 通过、plans 描述 bytes / sha 对、App 的 `_isAfDescriptor` 认它（共享指针的 flare-plans-r5 不认）、
   `PoseHubPlanSnapshot.fromBytes` → app af-plans / version af-plans-r1 / 96 个计划 / 口播 185 条 / 热身三档在 plans（af-warmup-t1:1 / af-warmup:2 / af-warmup-t3:3）、没有 pendingWarmupTiers；
   isCompatible：r2-v34@1.0.2 / 1.0.3 放行，r2-v33 任何版本拦住，SDK 1.0.1 拦住。
3. `af34_preflight_test.dart` / `plans34_preflight_test.dart` / `afplans34_preflight_test.dart` 在沙箱只做 `dart analyze`（SDK 1.0.4 worktree：No issues found）。

渲染机上的正式核对是 `../af34_preflight_test.dart`、`../plans34_preflight_test.dart`、`../afplans34_preflight_test.dart`（flutter test，走真实 PoseHubCatalogUpdater）。
