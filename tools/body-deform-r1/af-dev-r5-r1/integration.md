# AF dev 接入 r5 掌根版

本包只供 `breaking-airflare` 的 AF dev 三维场景使用。入口为 `runtime/index.mjs`，要求宿主提供同一个 `three@0.170.0` 和对应的 `three/addons/`，以及 WebGL2、WebAssembly SIMD 和 Web Crypto。文件可随 App 安装或由本地资源服务提供。模型沿用第五轮验证过的 GLB，掌根形变由和它配对的辅助骨轨驱动。[完整文件清单](manifest.json) · [运行时描述符](af-r5-deformation.json) · [SHA-256 清单](SHA256SUMS)

## 加载与绘制

下面的 `packRoot` 是本包所在目录的 URL，结尾有斜杠。`scene`、`camera`、`renderer` 由宿主创建。使用 App 的已校验缓存时，可将异步函数 `readBytes(url)` 传给两个工厂，返回 ArrayBuffer 或 Uint8Array。描述文件中的路径都从 `packRoot` 出发，包括辅助骨数据文件。宿主先以 catalog 描述符核对 `af-r5-deformation.json` 的字节及哈希，再将它解析为下例的 `d`。

```js
const {loadAFModel, createAFPlayback} =
  await import(new URL('runtime/index.mjs', packRoot).href);
const root = await loadAFModel({packRoot});
scene.add(root);
const player = await createAFPlayback({
  root, renderer, packRoot, track: d.full.source, helperTrack: d.full.helperTrack,
});
player.setFrame(178);
renderer.render(scene, camera);

// 首页使用独立闭合轨道，传局部帧号。
await player.setTrack(d.loop.source, d.loop.helperTrack);
player.setFrame(247);
renderer.render(scene, camera);
player.setFrame(0);
renderer.render(scene, camera);

// 返回教学原轨。
await player.setTrack(d.full.source, d.full.helperTrack);
player.setFrame(368);
renderer.render(scene, camera);

// 退出场景时结束控制器，再释放宿主持有的 GLB 和场景资源。
player.dispose();
scene.remove(root);
```

原轨的 20 个旋转通道驱动 22 根主骨，两根髌骨沿用原驱动约定。辅助轨为 64 根骨每帧各 10 个小端 Float32，顺序是局部位置 xyz、四元数 xyzw、缩放 xyz。稳定的骨顺序指纹、原轨指纹和解码后指纹都在 helper 描述符内。播放器拒绝错配的源轨、辅助骨顺序和损坏的文件。帧号是整数，可顺播、重复或倒拖。显式 `setTrack` 可在同一演员上切轨；切换验证失败时可继续使用原轨。

使用已有演员时可先 `prepareRig(root)`，再传 `createAFPlayback({rig, renderer, packRoot, track, helperTrack})`。若宿主已装配匹配的 toon-r5，采用其现有材质；全新模型走包里的 toon、发型和掌根描边。旧腕部与裤装回调须在接入方选择模式时互斥。控制器在 `setFrame` 完成骨和裤装更新，由宿主调用绘制。保留 App 相机和外层缩放，在实际 WebView 中复核镜头、首页与教学切换、切回后台后恢复及销毁重入。

## 正片和首页循环

| 用途 | 源轨 | 有效帧 | 辅助骨压缩字节 |
|---|---|---|---:|
| 训练、分段与自由拖动 | `r9f`，120 Hz | 0–660，共 661 帧 | 181,631 |
| 首页闭合循环 | `r9f-loop-r1`，120 Hz | 0–247，共 248 帧 | 85,265 |

闭合轨来自正片的 246–493 帧，两端均包含。其局部第 247 帧直接接第 0 帧，单周期 248/120 秒。局部 236–247 与 0–11 含接缝融合，正式闭合源还有根位置与朝向修正，所以正片和循环各有一份配对的辅助轨。首页可对循环时间取模后乘 120 并向下取整；教学使用全轨帧号。宿主现有的小数帧、跨轨渐变须用同一源时钟混合两套姿态，本包最小入口提供的是两个源轨的离散采样。正式闭合轨的阶段切点、`frameMap` 和教学元数据继续使用目录原值。[当前 AF 目录](https://media.uuugk.win/pack/r2-v36/catalog.json)

## SDK 与发布对象

在 AF 动作已有的 `motionTrack` 对象下新增一个可选的 `deformation` 文件描述符，沿用 `files.cover` 的 `path`、`bytes`、`sha256`、`assetName`、`downloadUrl` 和 `status`。目标是 `af-r5-deformation.json`，`contentType` 为 `application/json`。宽高、透明通道等字段只适用于图片。可复制的实际字段值在 `manifest.json → catalogExample.addition`，应深合并该新增字段，保留现有 `motionTrack.loop`、`segments`、`frameMap` 和其他字段。

| 读取方 | 支持边界 |
|---|---|
| 本包的 AF JS 读取器 `af-dev-r5-r1` | 支持 `posehub.motion-deformation/1`。AF 可从旧 SDK 保留的原始 action JSON 读取可选字段，交给新场景入口。 |
| AF 当前固定的 `ugk_coach 1.0.3`，Git `bc1055e8` | 没有 typed deformation 读取器。实测向 r2-v36 添加样例字段后，旧解析器仍成功读取 300/300 个动作，AF 的视频、封面、缩略图和可用状态一致。 |
| 后续 SDK | 建议 `ugk_coach 1.1.0` 作为首个正式支持版本，待 SDK 维护方实现并确定版本。清单中 `firstReleasedSdkReaderVersion` 为 null，App 以实际 capability 启用功能。现有目录的全局 `min_sdk` 可沿用。 |

建议上传对象键前缀为 `pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r5-r1/`。保持本包相对目录结构，例如前缀后接 `af-r5-deformation.json`、`runtime/index.mjs` 或 `assets/af-r5-r7-solver.wasm`。包内相对路径用于本地安装及 URL 解析，catalog 的 `path` 则从 `pack/r2-v1/` 起算。本次交付止于 Pose-Hub 功能分支，版本号、上传与频道切换由发布方安排。示例中的远端 URL 供核验上传后使用。
