# AF 与健身演示的人体路由

2026-12-10 将 Pose Studio 关节 r3 人体正式定名为 **V6**，用于后续新健身动作。各类动作按下表选择人体。

| 动作用途 | 人体与交付 |
| --- | --- |
| `breaking-airflare` 和今后经审核的 breaking 动作 | 使用 AF r5/r6 形变人体，22 根主骨和 64 根辅助骨。r6 使用固定外观表，并运行 AF 的 `r7 + v3.1` 动态裆部层。每个动作使用与自己源轨配对的辅助骨数据。 |
| Flare、HipLab 等新健身动作及新做的非 breaking 演示 | 使用 [V6 健身制作基准](../drill-anim/models/current-fitness-production.json)。Flare 计划中新增的拆解、定格和训练演示也按此路由。 |
| 复现既有 V5 动作、续跑已锁定人体的批次 | 按母版清单所记录的原人体、手型、配方与渲染入口出图。已发布的视频、封面与裁切通过原 pack 取用。 |

## 固定文件与 SHA-256

| 用途 | 文件或包 | SHA-256 |
| --- | --- | --- |
| AF r5/r6 共用模型 | [`af-r5-coach-palm.glb`](../tools/body-deform-r1/af-dev-r6-r2/assets/af-r5-coach-palm.glb) | `3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77` |
| AF r6 共用外观表 | [`af-r6-surface.zst`](../tools/body-deform-r1/af-dev-r6-r2/assets/af-r6-surface.zst) | `935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce` |
| AF r5 兼容档案 | [`af-dev-r5-r1` manifest](../tools/body-deform-r1/af-dev-r5-r1/manifest.json) | `dba7590aeea9ad112f3c899d28f54e655328a7fc946d39fa1f758dafbba9e9cf` |
| AF r6 的 r9f 档案 | [`af-dev-r6-r1` manifest](../tools/body-deform-r1/af-dev-r6-r1/manifest.json) | `eb0b0e4ca3cd2acea73cb6959c74b7289ddd6bf767440b4b47ed4e57fe77c8b1` |
| AF r6 的 r9g 开发交付 | [`af-dev-r6-r2` manifest](../tools/body-deform-r1/af-dev-r6-r2/manifest.json) | `38ca3ba89bd494108eef797a80064fba8740a93dcdebddd9046e94bd7dae6254` |
| r2-v39 中 `breaking-airflare` 的形变描述符 | [`af-r6-deformation.json`](../tools/body-deform-r1/af-dev-r6-r2/af-r6-deformation.json) | `dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6` |
| V6 健身人体 | [`coach-v6j.glb`](../drill-anim/models/coach-v6j-joint-r3/model/coach-v6j.glb) | `9f5b9bf40a77456d561808aadaf040f90d79ca9ead1bd0a090331c258aa17d1f` |
| V5 健身人体 | [`coach-v3r3-wristfix.glb`](../tools/v5/runtime/model/coach-v3r3-wristfix.glb) | `06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899` |

## 新健身动作的 V6 入口

V6 的生产身份为 `coach-v6j-joint-r3@v6-toon`。冻结的 `coach-v6j-joint-r3` 模型包来自 Pose Studio `cb7ad2d`，包清单保留导入时的状态。现行版本名、模型清单与入口由[健身人体指针](../drill-anim/models/current-fitness-production.json)记录。

从仓库根目录使用已校验的动作配方，先抽关键帧核对手脚支撑、道具接触与构图，再输出全部帧。换一次输出目录保留上一轮结果。

```sh
node tools/v6/render-masters-v6.mjs --recipe <配方.json> --root <预览目录> --frames 0,30,60 --size 256
python tools/action-package-v3/produce.py --profile v6 --recipes <配方文件或目录> --root <制作目录>
```

V6 输出 22 个姿态关节，含左右前脚掌。读取 20 关节旧动作时，每帧给缺失的前脚掌补静止角度。人体适配保留配方解算的肩胛和手部位置。V5 的旧裆部补丁与 V5 网格绑定，V6 由本身的运行时做形变。

V6 姿态文件为 `v6-pose.json`，格式为 `pose-hub-v6-pose@1`。制作前脚掌主动弯折时，在 spec 的 `v6.forefoot` 用 `left`、`right` 指向各自的 `timeline.tracks` 轨道，单位为度。前脚掌支持 −90° 到 40°，环尾回到首帧角度。带 V5 专属握持网格的配方，需要对应的 V6 手型适配后才能用 V6 出片。

V5 常规复现入口是 [`tools/v5/render-masters-v5.mjs`](../tools/v5/render-masters-v5.mjs)。带静态裆部权重或动态手指的既有动作按各自母版 `layer-manifest.json` 的入口和指纹复现。[V5 源文件说明](../tools/v5/runtime/SOURCES.md)

## catalog、渲染机与 SDK

- catalog 只在经审核的 breaking 动作条目写 `motionTrack.deformation`。非 breaking 和健身演示条目省略该字段，继续引用现行媒体。r2-v39 的 300 个动作中，仅 `breaking-airflare` 有该字段。其正片为 r9g 661 帧，首页闭环单独配对 248 帧，均为 120 fps。[r2-v39 固定 catalog](https://media.uuugk.win/pack/r2-v39/catalog.json)
- 渲染机用 V6 制作新健身动作。定稿成片和续跑批次按各自清单取用。AF 形变、外观和动态裆部层按审核后的 breaking 动作单独接入。
- SDK 对已审核的 breaking 动作按固定描述符校验后启用形变。健身条目继续播定稿视频和封面，不得使用 AF 形变身体。接入审查应拦下误写在非 breaking 条目上的 `motionTrack.deformation`。

## 新增 breaking 动作

1. 在动作目录和任务卡明确动作 ID、breaking 分类、人体版本、源轨修订、帧率、帧数和手型。有循环时同时固定循环源轨、接缝和帧映射。
2. 用固定人体和驱动为本动作烘焙辅助骨。正片和循环各自生成配对数据。清单核对模型、骨序、驱动、源轨和逐文件 SHA-256。参考 `posehub.motion-deformation/1` 描述符和 AF 接入说明。[描述符示例](../tools/body-deform-r1/af-dev-r6-r2/af-r6-deformation.json) · [AF 接入说明](../tools/body-deform-r1/af-dev-r6-r2/integration.md)
3. 在功能分支核查可见手型、接触、关节和裤装连续性，有闭环时复测接缝。用实际宿主核对帧映射、形变资源读取与兼容行为。目录变更只给这个已审核动作设置 `motionTrack.deformation`，并确认原健身条目的媒体和路由一致。发布继续走独立的授权流程。

## 全库实验归档

- `codex/all-r6-r1` **搁置：不用于健身演示**。保留原资产和全库判定作为实验记录。[分支说明](https://github.com/mhgd3250905/3D-Pose-Hub/tree/codex/all-r6-r1)
- `codex/all-r7-r1` **搁置：不用于健身演示**。保留原试点、权重实验和验证记录。[分支说明](https://github.com/mhgd3250905/3D-Pose-Hub/tree/codex/all-r7-r1)
