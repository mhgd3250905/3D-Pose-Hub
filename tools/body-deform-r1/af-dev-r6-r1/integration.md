# AF dev 接入 af-dev-r6-r1

AF 可以保留 r5 掌根、裤装形变、首页循环和教学飞渡，只在已装好的演员上增加一次 `installR6`。本包提供 AF 接入开发所需的代码、资源和回执。当前交付为 Pose-Hub 功能包，R2 上传、catalog / dev 频道切换、AF 构建和 App 发布均留在各自发布流程。

## 已核对的 AF 宿主

对 AF 仓库执行 `git show 8835a619:<路径>`，核对的分支为 `codex/af-body-r5`，完整提交为 `8835a6197a07ee4daceea259b6b15ef6b18438da`。该提交已经实现了原生 Flutter + WebView 的 r5 接入，可分三层看：

| 层 | 8835a619 实际行为 |
| --- | --- |
| Flutter 取件 | `app/lib/data/af_deformation.dart` 从 `catalog.tryGet('breaking-airflare')?.raw['motionTrack']['deformation']` 取描述符。核对版本、完整源轨与首页闭环、骨顺序、文件长度和 SHA-256，按内容哈希缓存。脚本清单也经校验，交给场景的只有十个数据别名。 |
| 同源挂载 | `app/lib/platform/scene/scene_asset_server.dart` 把上述数据挂到设备回环服务的 `/v5/af-deformation/`；完整与闭环的已验原轨分别挂到 `/v5/airflare-track.json` 和 `/v5/airflare-loop-track.json`。`scene_variant.dart` 用 `afDeformation=1` 启用经验证的数据。`app/lib/main.dart` 先读缓存，后台补取；Web 平台在 `kIsWeb` 分支跳过这一取件流程。 |
| Three.js 场景 | `app/scene/src/v5/renderer.js` 的 `loadFlareV5` 调用内置的 `deformation-r5/body.js`。宿主自行采样主骨与辅助骨、插值、融合首页飞渡并更新裤面。它运行 Vite 构建时打进 App 的 JS。包里的 `runtime/index.mjs` 不在这个调用链上。 |

AF 的本机 QA 检出还提供了一个可复用的模拟入口。`output/af-body-r5-qa/app/lib/main_r5_qa.dart` 的 `_EmbeddedCdn` 把已配置的媒体 URL 映射到 Flutter 的 `assets/r5_qa`，经同一读取器加载。在这份夹具的 `pack/r2-v37/catalog.json` 中，r5 入口为 `media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json`，7306 字节，SHA-256 为 `a254e2a43bfd7c5dc1a5cbc5feb305190f85662c44b6f488de0347d9ea457ac3`。此入口文件不在上述 AF 提交中。QA 目录与模拟 CDN 证明本机走过的接法；线上对象与频道状态由发布方另行回读。[AF 固定提交](https://github.com/mhgd3250905/AirFlare-App/commit/8835a6197a07ee4daceea259b6b15ef6b18438da)

## 完整轨与首页闭环

| 用途 | 动作源与局部帧号 | 对应辅助骨数据 |
| --- | --- | --- |
| 教学、分段、媒体预览 | `full`，r9f，120 Hz，0–660 共 661 帧。源 SHA-256 前缀 `5cdead11` | `full.helperTrack` + `full.helperData`，181631 字节 |
| 首页循环 | `loop`，r9f-loop-r1，120 Hz，0–247 共 248 帧，247 接 0。源 SHA-256 前缀 `a9226989` | `loop.helperTrack` + `loop.helperData`，85265 字节 |

闭环对应全轨含端点的 246–493。局部 236–247 与 0–11 有接缝修正，应使用独立闭环源和辅助轨。AF 的 `v5/home-loop.js` 把全轨时间映射到闭环局部时间。`v5/pose.js`、`deformation-r5/body.js` 共用 `loopSample.frame` 和 `loopSample.blend`，骨位置/缩放线性插值，旋转使用 slerp。保留两条采样器、`setProgress` 的小数帧及跨轨混合。R6 的静态表在两条轨之间共用，每个演员只安装一次。

## 描述符与数据映射

独立包的入口数据为 `af-r6-deformation.json`。catalog 仍在同一动作的 `motionTrack.deformation` 下放一个文件描述符，含 `path`、`assetName`、`bytes`、`sha256`、`downloadUrl`、`contentType`、`status`。仅替换该叶节点，保留原轨和闭环的哈希、阶段、相机、封面与视频映射。`path` 遵从 catalog 的 media 根，内层文件的 `path` 则相对这个新描述符的目录（`pathBase: "packageRoot"`）。精确文件回执以包内清单为准。[R6 描述符](af-r6-deformation.json) · [包清单](manifest.json)

主格式沿用 `posehub.motion-deformation/1`，新 `version` 是 `af-dev-r6-r1`。原有 `model`、`hair`、`outline`、`solver`、`topology.map/data`、`full/loop.source` 和两套 helper 文件与 r5 同字节，名称内的 `r5` 属于这些共享资产。新增 `appearance.id = "candidate-r6"`、`appearance.format = "posehub.optional-appearance/1"` 及 `installExport = "installR6"`。下列五个角色均有独立文件长度与 SHA-256。

| 角色 | 包内路径 | AF 落点 |
| --- | --- | --- |
| `appearance.surface` | `assets/af-r6-surface.zst` | 按描述符校验压缩字节，建议通过现有回环服务挂为 `/v5/af-deformation/surface.bin` |
| `appearance.installer` | `runtime/appearance/install.mjs` | 随 AF 场景构建的安装函数 |
| `appearance.layout` / `appearance.shader` | `runtime/appearance/surface-layout.mjs` / `runtime/appearance/surface-shader.mjs` | 与安装函数同版本、同相对目录 |
| `appearance.decoder` | `runtime/vendor/zstddec.module.js` | 模块内嵌 Zstd 解码器，作为本地受版本控制的依赖打包 |

### AF 改动位置

1. **读取器与降级。** 在 `app/lib/data/af_deformation.dart` 明确分派 r5、r6 两个版本。沿用 HTTPS、路径前缀、回执长度、校验缓存、骨架和双轨核验。R6 单独验证五个角色、安装导出和本次打包的可执行模块指纹；`runtimeModules` 的入口仍是 `runtime/index.mjs`。R6 的 `runtimeModules` 恰好 16 项，符合旧读取器的 16 项上限。`_source` 收到的是 `entry.key.split('.').last`，vendor 解码器的后缀为 `.js`，其 39,754 字节低于 `_limit` 对该后缀适用的默认 4 MiB 上限。读取器校验文件，本地 Vite 执行经审核的同版 JS。让返回值区分「已验 r5 底座」与「已验可用的 r6 外观」。外观缺件或不兼容可沿用已验 r5；底座缺件时按已有策略回到内置 V5。单纯让旧读取器接收新的 descriptor URL 会在版本检查处返回 null，不能据此宣称保住了 r5 掌根版。
2. **本地寻址。** 保留已有十个别名 `model.glb`、`hair.glb`、`outline.bin`、`helper-track.json`、`helpers.bin`、`loop-helper-track.json`、`loop-helpers.bin`、`topology.json`、`topology.bin`、`solver.wasm`。仅额外提供已验 `surface.bin`。Dart 现用「别名的后缀」校验源路径；对新角色明确校验源路径 `.zst`，然后才映射本地 `.bin`。这样能直接复用 `scene_asset_server.dart` 及 `scene_asset_router.dart` 当前的 `.bin` MIME 白名单。若保留 `.zst` 本地名，则要显式加入 MIME 白名单。`toon-r5.js` 的头发实际读 `/v5/hair-v3r5.glb`，已核对 AF 打包文件与 descriptor.hair 同 SHA-256 前缀 `4ddb1edf`。
3. **可执行模块随 App。** 建议从包内按原相对结构放到 AF 的 `app/scene/src/v5/deformation-r6/runtime/`，含 `appearance/` 三个模块、`vendor/zstddec.module.js`、对应许可和 `resources.mjs`。AF 的 `app/scene/package.json` 已固定 `three@0.170.0`，Vite 解析 `three` 与这些相对 import。用同一个 decoder 路径供新安装器和 r5 的 `deformation-r5/body.js` 引用，可避免包内展开两套解码器。安装器获得 `surfaceBytes` 后直接读取该数组；哈希构建后的 JS 所在 `/assets/` 不能用作动态表路径的推断依据。正常构建入口是 AF 的 `app/scene` 下 `npm ci`、`npm run build`；`vite.config.js` 将 JS、入口 HTML 和静态依赖写入 `app/assets/scene`，Flutter 按 `app/pubspec.yaml` 收录。锁定并审核生成的 scene bundle 后再由 AF 团队构建应用。
4. **在已验 r5 演员上安装。** 在 `app/scene/src/v5/renderer.js::loadV5Stage` 中保留预览用 `toon-r5.js`、已批准描边、`await toon.hairReady` 和 `await installR5Cloth(...)` 的顺序。随后调用下面的安装片段。原 `skinned` 数组是加发型、描边之前按 GLB 顺序收集的八个身体材质网格，直接用作 `rig.meshes`。每个实例保存自己的安装句柄，正常退出及初始化错误清理时均先释放 R6 外观，再释放 r5 裤装和演员。保留 `training-hub-stage.js::captureMaterial` 的动态着色器参数共享、渲染钩子与缓存回收，尤其裤装材质原有的 `userData.afBodyDeformation = 'r5'`。页面显示的外观版本另行标记。
5. **把启用结果送回 Flutter。** 在 `scene_variant.dart` / `app/scene/src/main.js` 增加可选的 R6 外观选择，只在已验 AF 底座和外观表同时存在时传给 `player.js`。场景 `ready` 回传实际启用的 `bodyDeformation`（r6、r5 或 legacy），更新 `scene_controller.dart` 只识别 r5 的日志。保留 `af_motion_track.dart`、`main.dart` 的缓存优先和代际检查、首页与教学页的 revision 键。若版本作为单独属性传递，还需在 native scene view 与 asset server 的 scene URI 生成路径逐层传递。现有 Flutter Web 分支只把轨道作为 blob 交给 iframe；Web 要另加同源资源挂载与真实浏览器验证。

```js
// AF app/scene/src/v5/renderer.js，在上述本地目录结构下的接入示意。
import {installR6} from './deformation-r6/runtime/appearance/install.mjs';

let appearance;
if (r5 && enableR6) {
  try {
    const url = new URL('./v5/af-deformation/surface.bin', document.baseURI);
    const response = await fetch(url, {redirect: 'error'});
    if (!response.ok) throw Error('AF R6 surface ' + response.status);
    const rig = {root, bones, meshes: skinned, pants};
    appearance = await installR6({rig}, renderer, {surfaceBytes: await response.arrayBuffer()});
  } catch (error) {
    console.warn('AF R6 appearance unavailable; using the verified R5 actor', error);
  }
}
// ready 的版本由 appearance、r5 两个实际结果决定。
// 两条退出路径中依次调用 appearance?.dispose()、cloth?.dispose()、disposeActor(root)。
```

## 首次做独立播放器

新建 QA 页或首次接入且无需宿主飞渡插值时，可直接采用包的统一入口。让宿主解析同一份 `three@0.170.0` 与 `three/addons/`，提供 WebGL2、Web Crypto、WebAssembly SIMD。保留整个包目录，`packRoot` 指向含描述符的目录 URL；本机缓存读取函数 `readBytes(url)` 返回 `ArrayBuffer` 或类型数组。Zstd 已包含在 `runtime/vendor/` 中。[统一入口](runtime/index.mjs)

```js
const {loadAFModel, createAFPlayback} = await import(new URL('runtime/index.mjs', packRoot));
const root = await loadAFModel({packRoot, readBytes});
scene.add(root);
const player = await createAFPlayback({
  root, renderer, packRoot, readBytes, track: d.full.source, helperTrack: d.full.helperTrack,
});
player.setFrame(178);
renderer.render(scene, camera);
await player.setTrack(d.loop.source, d.loop.helperTrack);
player.setFrame(247);
renderer.render(scene, camera);
player.setFrame(0);
renderer.render(scene, camera);
player.dispose();
scene.remove(root);
```

这里 `d` 是已经与 catalog 回执核对过的 R6 描述符。统一播放器会安装 R6 外观；在同一演员上二次调用安装函数会报错。由宿主切换外观时，可针对已具备 r5 底座的演员单独使用 `installR6` 和其 `dispose()`。独立入口按整数源帧采样，原生 AF 仍走上述连续时间路径。

## 接入验收与发布边界

先在 AF dev 夹具中接入，检查教学正片、首页连续两圈及 247→0、飞渡到教学与返回、暂挂恢复、演员退出重建。再测试缺表/坏表、基础包不兼容、已有缓存及离线重开，读取 WebView `ready` 的实际版本。用同机位检查 AF f122/178/348/368/426、发型、袜口、鞋面与鞋底、描边和裤面连续性。安装并退出外观后应能复原 r5。AF 场景打包、APK 和真实 WebView 的验收由接入方留证。

上一次 REDMI Turbo 5 Max、Android 17 的 Chrome FrameTimeline 对照中，预热后 r5 的 P95 为 **16.760384 ms**，冻结 r6 为 **16.761846 ms**，高 **0.001462 ms**。两边超过 33 ms 的间隔均为 0，严格的「r6 P95 ≤ r5」仍未通过。此次授权允许推进 AF dev 的打包与接入开发，该数值保留为已知实测结果。上线决策由 AF 发布方另行作出。[上一轮真机回执](https://github.com/mhgd3250905/3D-Pose-Hub/blob/8fe59d660404e5eff05f1ab649bdb7fc4ba0dbad/tools/body-deform-r1/round6/evidence/redmi-presentation.json) · [外观与几何结果](https://github.com/mhgd3250905/3D-Pose-Hub/blob/8fe59d660404e5eff05f1ab649bdb7fc4ba0dbad/tools/body-deform-r1/round6/RESULTS.md)
