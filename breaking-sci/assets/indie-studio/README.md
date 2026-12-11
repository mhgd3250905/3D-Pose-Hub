# PoseHub 日系手绘棚景摆件

资产版本 1.1.0。资产源自 EP948《久坐的危害》的一体石墨棚景。八个片场的摆件各有配色。道具网格、接触面和场内尺寸沿用首次归档，模型可独立摆放、改色和渲染。

## 文件

- [props.mjs](props.mjs) 是可编辑的模型和配色源。调用方传入 Three.js，可以单件建立和换色。
- [glb](glb/) 有十件独立模型，带分件和材质角色。钟的长短针和计时器指针有独立的旋转节点。
- [style.mjs](style.mjs) 和 [native-environment.glsl](native-environment.glsl) 复用 Pose Studio 的 indie 环境着色，适合石墨棚景和接地处理。
- [native-toon-bridge.mjs](native-toon-bridge.mjs) 让实物摆件接入人物的原生 indie 平涂与屏幕描边。GLB 保存网格、分件和各色材质角色。分阶光影与笔线由渲染时的 Pose Studio 生成。
- [manifest.json](manifest.json) 记录模型版本、每件文件的 SHA-256、配色、米制包围盒和接触面。 [layout-v7.json](layout-v7.json) 保留已审摆放位置。
- [export-glb.mjs](export-glb.mjs) 可重新导出 GLB，并实际回读核对网格数量、材质角色、包围盒和椅垫接触位置。

## 使用

模型单位为米，Y 轴向上。椅座正面和计时器正面朝 Z 轴正向，钟面和音箱正面朝 X 轴负向。曲面棚景的观看方向从内部朝外，地面和弧墙是同一个网格。

```js
import { createProp, recoatChair } from './props.mjs'
import { createIndiePaint } from './style.mjs'

const glsl = await fetch(new URL('./native-environment.glsl', import.meta.url)).then(response => response.text())
const contact = { value: new THREE.Vector4() }
const paint = createIndiePaint(THREE, glsl, { contact })

scene.add(createProp(THREE, 'cyclorama', { paint }))
const clock = createProp(THREE, 'clock', {
  palette: { face: '#ffe5a8', shell: '#d15f4a' },
})
clock.position.set(.85, 0, -.12)
scene.add(clock)
clock.getObjectByName('clock-minute').rotation.x = 1.3

recoatChair(existingChair, 'wood-chair', { palette: { frame: '#ac7650', seat: '#d5dca5' } })
const { scene: importedBag } = await gltfLoader.loadAsync('./glb/training-bag.glb')
scene.add(importedBag)
```

`contact.value` 的前三项是演员接地点的世界坐标，末项是接地阴影权重。已有 EP948 渲染页也可以直接传入自己的原生 indie `paint(color, options)`。参数 `kind` 为 0 时用于通用哑光，1 用于框架与木纹，2 用于布料和垫面。各摆件的可换色键见清单中的 `palette`。

用人物的原生画风时，先用 `attachStudioPropRendering({ toon, outline })` 适配固定版本的 `toon-r6.js` 和 `ssoutline.js`，由渲染页提供这两份模块。待当前角色的屏幕描边激活，再调用同一个控制器的 `styleRigidProps(meshes)`，传入已摆好且有颜色的刚性网格。幕布、接地阴影与辅助几何继续用场景材质。为回看所用的模块和设置，查阅样片的 `render.mjs`。

## EP948 八个片场的用法

八场共用石墨色一体棚景。钟、卷毛巾、音箱、落地灯、计时器与训练包从本目录加载。练功垫和两种椅子沿用现场网格，使用本目录的配色并保留原接触点。九件摆件在实际样片中与角色使用同一光向和平涂描线。棚景可从 `cyclorama` 独立加载。

| 片场 | 资产 ID | 样片配色和摆位 |
| --- | --- | --- |
| 1 久坐扶腰 | `clock`、`dark-chair` | 珊瑚红钟壳 `#d15f4a`、奶油表盘 `#ffe5a8`、深青刻度与红分针。椅架为深青 `#386664`、座板为草绿 `#9eb485`，沿用 0.45 m 座面。 |
| 2 核心演示 | `mat`、`rolled-towel` | 湖绿垫面 `#58a3a0` 配深青边；杏色卷巾 `#f3c886` 配莓红滚边 `#a94c67`。垫面沿用 y = 0.015 m 的支撑高度。 |
| 3 抽椅与肌群演示 | `wood-chair` | 蜂蜜木椅架 `#ad7245`、蜜糖色座板 `#dfaa62`。人体和椅子分离时，把椅子沿地面抽走。 |
| 4 舞步与腰背代偿 | `speaker` | 青蓝箱体 `#317a88`、暖金扬声器圈 `#e4aa5b`、靛蓝振膜和铜橘中心。箱体靠边摆放，保留舞步空间。 |
| 5 两项练习的预告 | `floor-lamp` | 杏黄亚麻灯罩 `#ecc373`、梅紫灯杆 `#815870`。落地灯放侧边，练习道具在后续片场出现。 |
| 6 站姿弓步拉伸 | `floor-timer` | 青苹果绿外壳 `#a1b960`、奶黄色表盘 `#fff0b8`、橘红指针。计时器缩至 0.9 倍放在人物侧边。 |
| 7 扶椅后踢 | `wood-chair` | 本场用浅橡木框 `#ac7650` 搭淡苔绿座板 `#d5dca5`。座面高 0.454 m，靠背板上缘为 0.9097 m，掌面贴合实际板顶。 |
| 8 结尾 | `training-bag` | 薰衣草紫包体 `#ae86be`、深紫提带 `#624f79`、暖铜色拉链。包放在落步范围外的侧后方。 |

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
