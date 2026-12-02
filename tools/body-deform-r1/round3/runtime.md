# SDK 实时三维接入

SDK 的 `main` 核对到 `bc1055e8ef179110f014113dacee63657f9e0bc6`。`ugk_trainer_runtime` 的 PoseHub 播放器把视频作为 WebGL 纹理，负责透明合成；训练播放器现有媒体路由允许 HTML、JS、CSS、MP4 与图片。这里没有可直接注册 Three.js 骨骼驱动的逐帧钩子。当前报告的验证对象是独立浏览器参考页。[SDK 播放页](https://github.com/mhgd3250905/ugk-3d-pose-sdk/blob/bc1055e8ef179110f014113dacee63657f9e0bc6/packages/ugk_trainer_runtime/assets/pose_hub_player/player.html) · [视频纹理合成](https://github.com/mhgd3250905/ugk-3d-pose-sdk/blob/bc1055e8ef179110f014113dacee63657f9e0bc6/packages/ugk_trainer_runtime/assets/pose_hub_player/player.js#L81) · [资源类型](https://github.com/mhgd3250905/ugk-3d-pose-sdk/blob/bc1055e8ef179110f014113dacee63657f9e0bc6/packages/ugk_trainer_runtime/lib/src/media/asset_router.dart#L147)

如果 SDK 增加实时三维入口，可由 Flutter 托管独立的 WebView/网页，复用已有的本地资源服务和生命周期信号。给该页面的固定资源清单增加 GLB、规则 JSON、ES 模块和描边二进制，使用正确 MIME，Three.js 与解码器随同打包。模型、规则、驱动、描边须跟随同一版本。Flutter 传动作、播放、暂停、定位等事件；每次绘制所需的骨姿、关节角和权重均留在 JavaScript 内。后台暂停，切换场景时释放 WebView，或显式释放纹理、材质、几何和渲染器。

## 一个输入帧如何变成人体姿态

1. 初次加载 GLB 后，`prepare` 恢复原 22 根主骨的父子关系。加载 toon-r5 与发型并应用候选的原描边宽度，读一次规则 JSON，绑定各骨、网格和目标索引。
2. 按原轨时间写入骨盆位置与原骨局部四元数。腕部驱动根据前臂和手的相对旋转求解辅助骨的摆动、扭转与轻微缩放；辅助骨和蒙皮权重存在 GLB，动画轨道仅提供原骨姿。逐帧解算不需要烘焙扩展轨道。
3. r2 使用 26 根腕部辅助骨，GLB 无 morph target。裆部沿用 r7 + v3.1 两层 CPU 修形，由 `scene.onBeforeRender` 在一次绘制前顺序更新。r1 才有 30 根辅助骨与 32 个 morph target。其独立驱动会按规则的角度曲线、归一化与髋部校准表，把数值写入 `mesh.morphTargetInfluences[mesh.morphTargetDictionary[name]]`，并同步身体和描边网格。实测 AF f178 时 r1 有 23 个非零权重。[r1 驱动](../candidate-runtime.mjs) · [r2 驱动](../r2/runtime.mjs)
4. r3 有 22 根主骨和 64 根辅助骨，同样没有 morph target。驱动依据扭转、摆动两个角度，在小角度保留原手掌权重的效果，大角度将受力范围向前臂多延伸 12 mm；每个顶点最多仍受四骨影响。r3 使用自己的骨索引、规则和 1,878 个顶点的描边数据。[r3 驱动](r3/runtime.mjs)
5. Three.js 执行蒙皮、绘制人物和描边。AF 原轨 120 Hz，0 至 660 帧共 5.50 秒。显示刷新率较低时依次处理跨过的输入帧，以保持扭转历史，只绘制当前显示帧。向后拖动时间轴时从 f0 恢复求解历史。参考页实际验证了播放到末帧、暂停、重播和倒退定位。

```js
const actor = await loadActor(modelVariant, renderer, camera);
const track = await loadAirFlare();
const player = bindTrack(actor, track);
// elapsedSeconds comes from the host's playback clock.
function renderAt(elapsedSeconds) {
  const frame = Math.min(track.frames.length - 1, Math.max(0, Math.floor(elapsedSeconds * track.fps)));
  player.advance(frame);
  renderer.render(actor.scene, camera);
}
```

[可运行的接入模块](playback.mjs) · [播放与拖动控制](player-page.mjs) · [AF 全片](../af-player.html)

渲染依赖沿用 Three.js r170 及其 GLTFLoader。Three.js 可直接驱动骨骼与形态键，现有项目还需要自定义 toon 材质、描边和两层修形的执行顺序，参考页因此复用了原模型加载和驱动实现。[Three.js 动画系统](https://threejs.org/manual/pages/animation-system.html) · [Three.js 源码与许可证](https://github.com/mrdoob/three.js)
