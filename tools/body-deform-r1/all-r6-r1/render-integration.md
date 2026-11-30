# R6 离线渲染接入

Flare 和 HipLab 继续用 SDK 播放预渲染视频。渲染机先用六个试点验证 R6 演员、辅助骨和外观表，成片仍走各动作现有的 V5 导出链。本分支提供取件和逐帧接口。正式渲染入口的 V5 材质与手型兼容仍需按下文实测。[试点与定稿指纹](pilots.json)

## 取件与运行

解包到新的本机目录，按 `manifest.json` 与 `SHA256SUMS` 校验。从可信本机回环 HTTP 服务挂载包根，浏览器继续用原渲染机锁定的 Three.js 实例。按动作加载 `media/<id>/r2-v40/r6/deformation.json` 及同目录 `track.source.json`、`track.helper.json`、`track.helper.bin`；AF 另有 `loop.*`。描述符内资源路径相对包根。模型与外观共享，入口为 `media/_shared/r2-v40/r6/runtime/all-r6.mjs`。清单中没有可用形变描述符的动作沿用已发布成片。远端建议前缀为 `pack/r2-v1/media/<id>/r2-v40/r6/`，此流程使用本机文件。

原 V5 宿主把裸模块名 `three` 改写到 `/src/viewer.js` 实际使用的 Vite 模块 URL，并核对 `Quaternion` 实例一致。渲染桥按这个映射处理 R6 的 `three`、GLTFLoader 和 MeshoptDecoder 依赖，把包内相对导入保留为同源 URL。可以由 Playwright 在原页面同源的 `/_r6/` 路由夹具中供给本机文件，`packRoot` 指向该目录。先校验本机原字节，只有浏览器取用的脚本分支做模块名改写，数据文件按原字节供应。`packRoot` 始终是明确的根目录 URL，不能从旧 V5 的 Blob 脚本 URL 推算。

R6 渲染桥从每个已发布动作的 `source.renderCommit` 和实际母帧 `layer-manifest.json` 选择旧入口。常规入口是 `tools/v5/render-masters-v5.mjs`；六个试点实际用到 V5r2、V5 cf2 及原生松手三个入口。先执行相同的 `loadRecipe`、`openScene`、`stageAt`，保留解算器和道具。把现有 V5 浏览器端挂接点接到新演员，在每帧 `stageAt` 之后、原来的 `extent` 与 `render` 之前应用 R6 帧。下段示例展示包浏览器 API，`renderer` 和 V5 材质初始化由原宿主提供。

```js
const api = await import(new URL('media/_shared/r2-v40/r6/runtime/all-r6.mjs', packRoot));
const descriptor = await api.loadActionDescriptor({actionId, packRoot});
const root = await api.loadR6Model({packRoot});
const rig = api.prepareR6Rig(root);
const frames = await api.createR6FrameReader({rig, descriptor, packRoot});
const controls = await api.loadR6SceneControls({descriptor, packRoot});
// 用该动作冻结的 V5 toon 配置完成宿主材质与描边，并将新演员交给原 V5 场景。
const appearance = await api.installR6Appearance({rig, renderer, packRoot});
// 每帧在宿主 stageAt 完成后，使用同一时间轴对应的源帧索引。
frames.setFrame(sourceFrame);
// 继续执行该动作原有手型更新、范围检查与渲染。退出时释放 appearance 和演员。
```

旧宿主需要 GLB 字节时可用 `readR6ModelBytes({packRoot})`。旧 `installV5` 要求左右两侧存在 `ForearmTwist1` 且腕部初始化成功，R6 GLB 提供的是 `WristR3_*`，单独替换旧 `glb` 参数就会被拒绝。用 `loadR6Model` 加载新演员，并从 `installV5` 复用场景布局、影子和道具路径，跳过旧腕部驱动及旧裤装权重写入。逐帧挂钩在原 `stageAt` 后调用 `frames.setFrame(sourceFrame)`，继续运行原宿主的独立手指更新及 `extent/render`。R6 已接管同一演员的骨架，旧 `__v5.pose()` 会覆盖新姿态。

`createR6FrameReader` 用经校验的动作源和 64 根辅助骨驱动同一演员。沿用旧片的取样时间、每秒帧数和接缝，核对源帧索引及分段映射。V5 的 `v5-pose.json` 通常还存有不参与成片的尾端 QA 帧。受接触约束的动作要对照原宿主世界矩阵、手/脚与道具位置。V5 传姿态时可能还有躯干局部位移、肩胛位移和 V5r2 手指轨。只含 `p` / `q` 的轨道无法证明这些约束仍成立，缺少数据时需按原 `stageAt` 顺序重放并录下相应的局部变换。现有动作源提供 `offsets` 时，逐帧读取器会按该演员绑定姿态应用原位移。

`breaking-airflare` 单独走 `createR6AFPlayback`。正片和首页闭环分别选择 `full` 和 `loop`，使用 r9g 原始 120 fps 和原母版索引映射。本入口应用 AF 的 `r7+v3.1` 动态裤装层。其余动作的描述符使用 `pantsLayers: "off"`，但各动作旧 V5 的裆部静态权重补丁仍属于对照定稿。旧补丁会校验骨表和原权重摘要，不能直接打到 86 骨的 R6 演员。裆部看样用三列，同帧定稿、R6 关闭 AF 动态层、R6 临时开启 AF 动态层。比对裆部轮廓、阴影和局部交面，并记录越过原有判定或可见退化的位置。发现关闭动态层后依然差于定稿时，保持该动作旧成片，另行修正 R6 上的对应权重或接触。

## 保留 V5 的画面和手型

每个试点的母帧均为 1080 × 1080、30 fps。用相同 recipe、固定相机、投影参数和 `camera.view`；保留人的原始比例和根位置、道具、背景透明、旧 toon 参数、原是否秃头、FX 与投影开关。使用旧 `framing.json` 的 `crop` 和 `sourceSize`，原有超出画布的裁切坐标照用，由透明填充保持布局和人物大小。现有 `compose.py` 默认从新 alpha 动态重算整圈裁切，因此组合阶段需喂入已校验的旧裁切四元组和封面帧。SDK 成片沿各动作原规格输出，试点为 720 × 1440 的 RGB+alpha MP4、640 × 640 封面及 192 × 192 缩略图。源 catalog 封面帧为 `null` 的 `s-pigeon`，采用已归档 `package.json` 的封面来源 f114 做样检。

当前 V5 toon 有两套需分别核对的版本。后期 `0217d8d9` 通过 `TORSO_KNEE_INK` 和 `onBeforeRender` 收窄重叠膝部描边，较早的 `21ce3541` 直接使用 `olW`。交付的外观安装器针对这两个着色器保留原分支和 uniforms，再乘 R6 描边压力，并把旧回调的脏标记转到新材质。两套固定版本都通过本机的八个表面安装及释放回归，原 V5 秃头一直保留。常规 V5 试点使用仅外观接口，AF 全播放器按自己的已核验方式安装发型和描边。[材质安装复测](qa/verify-v5-appearance.mjs)

在 Chrome GPU 上用实际包体、各自冻结 V5 材质和已发布动作的姿态做了局部看样。Flare `t-seated-straddle-lifts` f141 与 HipLab `h-wall-straddle` f135 的 AF 裤装 `off` / `on` 都成功编译和绘制，配对相机、骨矩阵逐值相同。640 × 640 裆部近景中分别有 4,777 和 2,872 像素变化，肉眼可见中缝和下缘轮廓改变。非 AF 默认关闭 AF 动态层。近景用同一局部机位与末段 9 个源姿态，未加载原场景道具或投影，完整 V5 布局和与定稿的成片差异仍以原宿主试点验证为准。[GPU 回执](qa/v5-shader-smoke.json)

```powershell
$qa = 'tools/body-deform-r1/all-r6-r1/qa'
node "$qa/verify-v5-appearance.mjs" $packRoot
python "$qa/v5-shader-smoke.py" --pack-root $packRoot --out $freshProbeDir
```

渲染桥挂接后用原宿主逻辑隔离旧身体与道具。由 `WebXR_Clipped_Hand` 提供的定稿握持手必须在原位继续显示，同时隐去新演员重叠手面。旧 `cutForHubGrasp` 会切三角并重写腕部权重，改变 R6 外观表验证所用的索引拓扑。此类动作需要先校验八个原始 primitive，再按原顶点对应传递外观属性和切腕规则，并实测外观表、描边与腕缝。

25 个动作有 `track.v5-controls.json`，`loadR6SceneControls` 会校验其动作、帧数和帧率。对 `h-sumo-pry` 等动作，从 `controls.frames` 按 `frame` 取每侧 `v5r2Hands` 的 19 个数值。读取器已包含头部旋转，宿主只将手指参数接入旧几何手指适配器。在外观安装后才让手指适配器缓存最终几何、法线和 `toonN`，每帧按原时间设置手指关节。比较旧素材与 R6 最终模型上选中的手指顶点、手形、接触与法线。若动作有这个额外手型但对应帧数据缺少、读取失败或顶点不兼容，继续引用原成片。

## 试点顺序和收件

| App | 动作 ID | 同机位重点 | 原封面或归档样检帧 |
| --- | --- | --- | ---: |
| Flare | `t-quadruped-backhand-press` | 手背支撑时的极限腕角和手面接触。把定稿本来就有的手背支撑与新增掌面反转分开记录 | 174 |
| Flare | `t-seated-straddle-lifts` | 托马斯类宽分腿压缩，检查最高抬腿时会阴、裤裆描边和承重掌 | 141 |
| Flare | `t-high-plank-back-kick` | 宽位高平板单腿伸髋，检查两侧后踢、承重掌与脚尖 | 160 |
| HipLab | `h-wall-straddle` | 仰卧贴墙大外展，检查会阴、脚跟和墙面 | 135 |
| HipLab | `h-sumo-pry` | 宽距深屈髋，检查肘推膝、裆部和原松手指节轨 | 174 |
| HipLab | `s-pigeon` | 非对称前后髋，检查会阴、脚/腿与地面和支撑砖 | 114 |

先按旧入口使用 `--frames` 生成相同时间戳的对照，至少涵盖起始、峰值、退出与接缝，再为通过的试点出完整循环。并列样片使用相同的裁切和取景，额外裤裆近景仅用于质检。回执附每片旧配方与来源、可见手型和手网格、相机及裁切、模型/外观/源轨/辅助轨、实际使用的裤装模式与选帧指纹。检查浏览器 shader 错误、接触和穿地、裤装体积与自交、描边/阴影裁边，以及视频第一帧和封面。分工交给渲染机时，一次最多两路、每路 1 job，输出写到独立运行目录。试点结果用于复核，保留既有发布状态。
