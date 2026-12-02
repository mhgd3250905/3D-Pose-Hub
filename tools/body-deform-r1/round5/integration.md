# 如何接入 SDK 和 Air Flare

本轮在 Pose-Hub 的参考播放器验证。下列改动是给接入方的实施清单。SDK 源码核对到 `bc1055e8`，AF App 核对到 `48881153`。Android Chrome 的数据适用于此参考页，App WebView 需另测。

## SDK 的可选数据

| 位置 | 建议修改 |
|---|---|
| `lib/src/catalog/pose_hub_app_test_pack.dart` | 在 `PoseHubPackAction` 顶层增加可空的 `deformation`，只在支持的格式和渲染能力下启用。当前 `files` 会拒绝额外的媒体类型，继续沿用其 video / cover / thumbnail 校验。 |
| 同文件的 `PoseHubAppTestCatalog`、`PoseHubPackFile` | 在目录层声明一份共享模型、描边、拓扑和解算器资源清单。每个动作的 `deformation.helperTrack` 用 `PoseHubPackFile` 引用自己的描述文件；复用 `path/bytes/sha256/downloadUrl`、路径检查和 `resolve`，发布清单使用包内相对路径。 |
| `packages/ugk_trainer_runtime/lib/src/pose_hub/pose_hub_catalog_updater.dart`、`pose_hub_catalog_io_native.dart` | 目录核验沿用 `PoseHubCatalogUpdater.checkNow()`。进入 3D 动作时先按哈希查共享缓存，再按需取该动作的文件。下载到临时文件，核对字节数和 SHA-256 再原子安装。并发打开同哈希的动作合并下载。目录切换时让正在播放的版本用完已绑定文件。 |
| 同目录的 `pose_hub_pack_media.dart`、`pose_hub_pack_surface*.dart` | 视频消费者继续使用视频路由。仅在宿主请求实时 3D 且具备匹配模型、WebGL2 和 WASM SIMD 时提供新的场景资源。旧目录、离线缺件、校验失败、能力不足时回到宿主原有显示方式。 |

`posehub.helper-track/1` 描述文件已有实际样例。它记录 action、frames、fps、源文件与规范化轨道的 SHA-256、模型/驱动/骨顺序指纹，以及辅助骨压缩文件的路径、长度、压缩及解码哈希。建议宿主先核对由目录锁定的共享资源组，再核对动作文件；否则相同骨名仍可能配上不同的反绑定矩阵。该格式使用 Zstandard 压缩，每源帧是 64 根辅助骨、每骨 10 个小端 Float32，顺序为局部位置 xyz、四元数 xyzw、缩放 xyz。AF 解码 1,692,160 字节，保留当前动作即可。[真实描述文件](af-r9f.json) · [读取与随机定位](compact-track.mjs)

## Air Flare 的接线

参考页复用第四轮已有辅助骨，所以样例描述文件从本页引用 `../round4/bake/assets/aux-…bin`。SDK 的 `_path` 会拒绝带 `..` 的路径段。打包时应把同一文件映射为包根的 `shared/aux-…bin`，重新计算描述文件的字节数与哈希。181,631 字节的辅助骨原件可按原 SHA-256 复用。

1. 在 `app/scene/src/v5/motions.js` 的 `resolveV5Motion/loadAirFlareTrack` 旁解析动作描述和共享资源引用。把 SDK 已核验资源的相对路径交给 `app/lib/platform/scene/scene_asset_server.dart` 与 `scene_asset_router.dart`。现有路由已支持 `.bin`、`.wasm`、`.mjs` 和 `.json`，将精确的文件加入资源映射即可。
2. 在 `app/scene/src/v5/renderer.js` 的 `loadFlareV5` 增加可选模型配置。选择掌根版 GLB、对应骨层级和原 toon 描边修订。完成 `applyToon` 和发型加载后，每个模型实例安装一次共享裤装解算器与裤身/描边着色器。两道材质都要接入。AF 当前的 `crotchfix-v31.js` 与参考源码的 LF 指纹相同，`crotchfix.js` 和 `toon-r5.js` 的指纹有差异。需核对实际 shader 片段，并在 App 的 0.93 外层缩放与地面对齐下复验世界坐标。
3. 在 `pose.js` 的 `createV5Pose` 保留 22 根主骨及骨盆采样，通过独立的 64 骨读取器叠加局部变换。当前 16 骨腕轨有固定长度门槛，不能把 64 骨文件塞入该入口。在 `renderer.js` 的 `setProgress` 选择一次驱动，同一帧只运行一套腕部驱动和裤装修形。更新世界矩阵后求裤装，更新 skeleton 后绘制。材质复用宿主的 toon-r5 顶点逻辑。[参考播放器接线](../round3/player-page.mjs)
4. 参考页逐个原始帧可确定重放，支持随机拖动。App 的首页循环与教学支持小数帧和混合。接入时让辅助骨使用和主骨相同的源时钟，在 `home-loop.js`、`teaching-motion.js` 的跨缝与混合段，同步计算两个动作各自的源帧；平移/缩放 lerp，四元数最短路 slerp，并在同一混合权重上合成。App 接入验收需另取小数帧与接缝前后对照。若只有一侧具备对应资源，整段沿用原渲染路径。
5. 动作切走后释放该动作的解码数组和临时请求；场景销毁时释放新材质、GPU 属性、WASM 实例及事件处理器。共享的是不可变资源的字节/已编译模块，每个角色各持可变求解缓冲区。用实际 WebView 在同一手机复验 10 秒循环、反向拖动、切换动作和内存回收，再决定接入范围。

着色器采用 Three.js r170 的四权重骨蒙皮顺序。Filament 的现成渲染管线及 Emscripten 的 WASM 工具链提供了其他实施途径；本次复用 AF 已在用的 Three.js toon-r5，使原始描边也能同帧对照。[Three.js r170 顶点蒙皮](https://github.com/mrdoob/three.js/blob/r170/src/renderers/shaders/ShaderChunk/skinning_vertex.glsl.js) · [Filament](https://github.com/google/filament) · [Emscripten](https://github.com/emscripten-core/emscripten)
