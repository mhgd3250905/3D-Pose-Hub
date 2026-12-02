# AF 与健身演示的人体路由

2026-11-30 确认。每个动作按已核准的用途选择人体。渲染机、catalog 维护和 SDK 接入都遵守这份分工。

| 动作用途 | 人体与交付 |
| --- | --- |
| `breaking-airflare` 和今后经审核的 breaking 动作 | 使用 AF r5/r6 形变人体，22 根主骨和 64 根辅助骨。r6 使用固定外观表，并运行 AF 的 `r7 + v3.1` 动态裆部层。每个动作使用与自己源轨配对的辅助骨数据。 |
| Flare、HipLab 等健身演示及其余非 breaking 动作 | 使用现行稳定 V5 人体，保留各动作定稿的手型、静态裤装权重和现有成片。已发布的视频、封面和裁切继续按固定版本消费。本次定规不触发重渲。 |

Flare 计划里的拆解、定格和训练演示也走 V5。动作名称、所属 App 和计划名称不改变 catalog 中已经核准的动作路由。

## 固定文件与 SHA-256

| 用途 | 文件或包 | SHA-256 |
| --- | --- | --- |
| AF r5/r6 共用模型 | [`af-r5-coach-palm.glb`](../tools/body-deform-r1/af-dev-r6-r2/assets/af-r5-coach-palm.glb) | `3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77` |
| AF r6 共用外观表 | [`af-r6-surface.zst`](../tools/body-deform-r1/af-dev-r6-r2/assets/af-r6-surface.zst) | `935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce` |
| AF r5 兼容档案 | [`af-dev-r5-r1` manifest](../tools/body-deform-r1/af-dev-r5-r1/manifest.json) | `dba7590aeea9ad112f3c899d28f54e655328a7fc946d39fa1f758dafbba9e9cf` |
| AF r6 的 r9f 档案 | [`af-dev-r6-r1` manifest](../tools/body-deform-r1/af-dev-r6-r1/manifest.json) | `eb0b0e4ca3cd2acea73cb6959c74b7289ddd6bf767440b4b47ed4e57fe77c8b1` |
| AF r6 的 r9g 开发交付 | [`af-dev-r6-r2` manifest](../tools/body-deform-r1/af-dev-r6-r2/manifest.json) | `38ca3ba89bd494108eef797a80064fba8740a93dcdebddd9046e94bd7dae6254` |
| r2-v39 中 `breaking-airflare` 的形变描述符 | [`af-r6-deformation.json`](../tools/body-deform-r1/af-dev-r6-r2/af-r6-deformation.json) | `dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6` |
| 健身演示的 V5 定稿模型 | [`coach-v3r3-wristfix.glb`](../tools/v5/runtime/model/coach-v3r3-wristfix.glb) | `06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899` |

V5 制作沿用动作原有的 V5 renderer、recipe 和手型。常规入口为 `tools/v5/render-masters-v5.mjs`，带静态裆部权重或动态手指的动作以各自母版 `layer-manifest.json` 记录的入口和文件指纹为准。V5 自己的静态权重补丁与 AF 的动态裆部层各自独立。[V5 源文件说明](../tools/v5/runtime/SOURCES.md) · [V5 常规渲染入口](../tools/v5/render-masters-v5.mjs)

## catalog、渲染机与 SDK

- catalog 只在经审核的 breaking 动作条目写 `motionTrack.deformation`。非 breaking 和健身演示条目省略该字段，继续引用现行媒体。r2-v39 的 300 个动作中，仅 `breaking-airflare` 有该字段。其正片为 r9g 661 帧，首页闭环单独配对 248 帧，均为 120 fps。[r2-v39 固定 catalog](https://media.uuugk.win/pack/r2-v39/catalog.json)
- 渲染机给健身演示继续用 V5。健身任务单不得为换身体而重渲、切换到 AF 形变播放器、安装 AF 外观表或启用 AF 动态裆部层。
- SDK 对已审核的 breaking 动作按固定描述符校验后启用形变。健身条目继续播定稿视频和封面，不得使用 AF 形变身体。接入审查应拦下误写在非 breaking 条目上的 `motionTrack.deformation`。

## 新增 breaking 动作

1. 在动作目录和任务卡明确动作 ID、breaking 分类、人体版本、源轨修订、帧率、帧数和手型。有循环时同时固定循环源轨、接缝和帧映射。
2. 用固定人体和驱动为本动作烘焙辅助骨。正片和循环各自生成配对数据。清单核对模型、骨序、驱动、源轨和逐文件 SHA-256。参考 `posehub.motion-deformation/1` 描述符和 AF 接入说明。[描述符示例](../tools/body-deform-r1/af-dev-r6-r2/af-r6-deformation.json) · [AF 接入说明](../tools/body-deform-r1/af-dev-r6-r2/integration.md)
3. 在功能分支核查可见手型、接触、关节和裤装连续性，有闭环时复测接缝。用实际宿主核对帧映射、形变资源读取与兼容行为。目录变更只给这个已审核动作设置 `motionTrack.deformation`，并确认原健身条目的媒体和路由一致。发布继续走独立的授权流程。

## 全库实验归档

- `codex/all-r6-r1` **搁置：不用于健身演示**。保留原资产和全库判定作为实验记录。[分支说明](https://github.com/mhgd3250905/3D-Pose-Hub/tree/codex/all-r6-r1)
- `codex/all-r7-r1` **搁置：不用于健身演示**。保留原试点、权重实验和验证记录。[分支说明](https://github.com/mhgd3250905/3D-Pose-Hub/tree/codex/all-r7-r1)
