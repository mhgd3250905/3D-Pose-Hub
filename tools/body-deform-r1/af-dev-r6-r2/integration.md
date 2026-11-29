# AF dev 接入 af-dev-r6-r2

本包保留 `af-dev-r6-r1` 的人体、发型、描边、裤装求解器、骨序和 `candidate-r6` 外观表。由 r9g 重烘两条 64 辅助骨轨。接入时原轨、闭环和形变描述符必须成组更新，读取器会校验轨道内容与辅助骨轨一一对应。[上一版宿主接入说明](https://github.com/mhgd3250905/3D-Pose-Hub/blob/be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6/tools/body-deform-r1/af-dev-r6-r1/integration.md)

| 用途 | 轨道 | 采样 |
| --- | --- | --- |
| 教学正片 | `full` / `r9g` | 120 fps，0–660，共 661 帧。原文件 SHA-256 `2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a` |
| 首页闭环 | `loop` / `r9g-loop-r1` | 120 fps，全轨 246–493 对应本地 0–247，共 248 帧。沿用腾空修正和接缝两侧各 12 帧的融合，局部 247 接 0 |

`af-r6-deformation.json` 沿用 `posehub.motion-deformation/1`，`version` 为 `af-dev-r6-r2`。宿主若按版本值分派，需要接受这个新版本，并沿用 r6 的加载和降级逻辑。继续使用原有分段、时间映射和飞渡混合。独立浏览器播放器的入口仍是 `runtime/index.mjs`，默认加载本版正片。闭环须显式传 `loop.source` 与 `loop.helperTrack`。[形变描述符](af-r6-deformation.json) · [文件清单](manifest.json)

建议对象键前缀为 `pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/`，保留包内相对路径。清单中 `catalogExample` 的远端地址适用于后续上传并回读验证之后。本包用于 AF dev 交接。手机 WebView 和真机性能由接入方单独验收。

从仓库根可执行 `node tools/body-deform-r1/af-dev-r6-r2/qa/bake-tracks.mjs --verify` 和 `python tools/body-deform-r1/af-dev-r6-r2/qa/build-package.py` 核对轨道烘焙、元数据及文件指纹。
