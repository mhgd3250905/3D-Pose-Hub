# PoseHub 日系手绘棚景摆件

资产版本 1.0.0。源自 EP948 已审的一体石墨棚景和摆件。所有片场使用同一个背景与地面，靠摆件、动作和机位区分。钟、练功垫、卷毛巾、深色椅、浅木椅、音箱和落地灯可独立摆放。小计时器和训练包供后半段取用。

## 文件

- [props.mjs](props.mjs) 是可编辑的模型和配色源。调用方传入 Three.js，可以单件建立和换色。
- [glb](glb/) 有十件独立模型，带分件和材质角色。钟的长短针和计时器指针有独立的旋转节点。
- [style.mjs](style.mjs) 和 [native-environment.glsl](native-environment.glsl) 复用 Pose Studio 原生 indie 环境着色分支，再应用 v7 的石墨棚灯光、表面笔触和接地处理。GLB 内保存网格、分件和材质角色，渲染时可重新应用同一套手绘材质。
- [manifest.json](manifest.json) 记录模型版本、每件文件的 SHA-256、配色、米制包围盒和接触面。 [layout-v7.json](layout-v7.json) 保留已审摆放位置。
- [export-glb.mjs](export-glb.mjs) 可重新导出 GLB，并实际回读核对网格数量、材质角色、包围盒和椅垫接触位置。

## 使用

模型单位为米，Y 轴向上。椅座正面和计时器正面朝 Z 轴正向，钟面和音箱正面朝 X 轴负向。曲面棚景的观看方向从内部朝外，地面和弧墙是同一个网格。

```js
import { createProp, recoatChair } from './props.mjs'
import { createIndiePaint, restoreIndieFinish } from './style.mjs'

const glsl = await fetch(new URL('./native-environment.glsl', import.meta.url)).then(response => response.text())
const contact = { value: new THREE.Vector4() }
const paint = createIndiePaint(THREE, glsl, { contact })

scene.add(createProp(THREE, 'cyclorama', { paint }))
const clock = createProp(THREE, 'clock', {
  paint,
  palette: { face: '#b9ac98', shell: '#655b57' },
})
clock.position.set(.85, 0, -.12)
scene.add(clock)
clock.getObjectByName('clock-minute').rotation.x = 1.3

recoatChair(existingChair, 'wood-chair', { paint })
const { scene: importedBag } = await gltfLoader.loadAsync('./glb/training-bag.glb')
scene.add(restoreIndieFinish(importedBag, paint))
```

`contact.value` 的前三项是演员接地点的世界坐标，末项是接地阴影权重。已有 EP948 渲染页也可以直接传入自己的原生 indie `paint(color, options)`。参数 `kind` 为 0 时用于通用哑光，1 用于框架与木纹，2 用于布料和垫面。各摆件的可换色键见清单中的 `palette`。


## EP948 八个片场的用法

八场沿用 v7 的石墨色一体棚景和中性暖棚光。钟、卷毛巾、音箱、落地灯、计时器与训练包从本目录加载。练功垫和两种椅子沿用现场几何，调用本目录的配色并保留原有接触点。棚景可从 `cyclorama` 独立加载。

| 片场 | 资产 ID | 样片配色和摆位 |
| --- | --- | --- |
| 1 久坐扶腰 | `clock`、`dark-chair` | 米灰钟面 `#b8ab98`、暖石墨钟壳 `#665c55`、炭青椅架 `#4b545d`、暖灰座板 `#686469`。深椅沿用 0.45 m 座面与原起坐位置，立钟在人物后侧。 |
| 2 核心演示 | `mat`、`rolled-towel` | 灰鼠尾草垫面 `#657368`、细边 `#526458`、浅麻灰卷巾 `#b3a596`。垫和毛巾随片场退出，复用时保持 y = 0.015 m 的原垫面高度与人物支撑位置。 |
| 3 抽椅与肌群演示 | `wood-chair` | 暖木椅架 `#987e66`、浅座板 `#b09c81`。在人体和椅子分离后把椅子沿地面抽走。 |
| 4 舞步与腰背代偿 | `speaker` | 深蓝灰外壳 `#454955`、暗镍圈 `#80838a`。音箱靠边摆放，留下完整舞步空间。 |
| 5 两项练习的预告 | `floor-lamp` | 亚麻灯罩 `#8a7969`、暖灰灯杆 `#565256`、柔暖灯底 `#c6aa83`。落地灯放侧边，练习道具在后续对应片场出现。 |
| 6 站姿弓步拉伸 | `floor-timer` | 灰绿壳 `#6b817c`、米灰表盘 `#b8afa0`、暖棕指针 `#b18b64`。计时器以 0.9 倍缩放放在演示人物侧边，两鞋都有独立地面接点。 |
| 7 扶椅后踢 | `wood-chair` | 暖木椅架 `#987e66`、座板 `#b09c81`。样片专用椅的座面为 0.454 m，靠背板上缘为 0.9097 m。掌部按这张椅子的实际板顶以及该场朝向标定。 |
| 8 结尾 | `training-bag` | 低饱和橄榄灰包体 `#657668`、炭灰提带 `#464c48`。包在人物落步范围外的侧后方。 |

前五场的固定摆放见 [layout-v7.json](layout-v7.json)。样片目录中的 `production/stage.composed.js` 记录实际镜头与道具退出时序，`production/exercise.js` 记录后三场的局部坐标和椅背支撑。替换已调过的椅子材质时用 `recoatChair`，掌部与椅子的几何接触会沿用现场版本。

## 支撑位置

| 资产 | 关键支撑 |
| --- | --- |
| 深色椅 | 座面 y = 0.45 m，后立柱顶 y = 0.87 m，靠背板顶 y = 0.8406 m |
| 浅木椅 | 座面 y = 0.45 m，后立柱顶 y = 0.93 m，靠背板顶 y = 0.8964 m |
| 练功垫 | 宽 2.12 m，深 1.08 m，默认顶面 y = 0.015 m，薄边饰与顶面齐平 |

椅背板与两根后立柱的范围分别写在清单里。用掌撑住椅背时，按实际接触的那一块取锚。已有镜头通过 `recoatChair` 上色后可以继续用原来的网格、变换和锚。

## 重新导出

用与 Pose Studio 相同的 Three.js r170。可在工作区之外装好依赖，再指定该 npm 包的目录。

```powershell
npm install --prefix "F:/PoseHub-v3/tools/indie-prop-export" --no-audit --no-fund three@0.170.0
node export-glb.mjs "F:/PoseHub-v3/tools/indie-prop-export/node_modules/three"
```

设计基线来自 EP948 v7 的 `stage-base.js`，椅子接触几何对应 PoseHub 的 [props-chair.js](../../../drill-anim/page/props-chair.js)。原生着色源为该版审过的 Pose Studio `site/photo-scenes.js` 中的 `ENV_NOISE_GLSL`。源文件与抽出的 GLSL 哈希见清单。
