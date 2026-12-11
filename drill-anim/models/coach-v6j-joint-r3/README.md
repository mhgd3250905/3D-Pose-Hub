# coach-v6j-joint-r3：Pose Studio 关节 r3 人体（待 Pose-Hub 核对适配性）

> 状态：**候选**。来源是 pose-studio `main` @ `cb7ad2d`（2026-12-10，CHANGELOG #45「r3 人体建模进入源码主线」）。
> 还没部署到 Pose Studio 生产（生产仍是 r4，部署 ae74e1ae），没接入 Pose-Hub 渲染，不改任何指针（`current-production.json` 等都没动）。
> 用途：给 Pose-Hub 那边核对这个建模的适配性。

## 1. 相比上一版备份（`coach-v6j-joint-r3m`，PR #57 分支）改了什么

| 项 | 变化 |
|---|---|
| `model/coach-v6j.glb` | 10,420,844 → 12,857,892 字节。新增 `leftToe` / `rightToe` 前脚掌关节（挂在 leftFoot / rightFoot 下），蒙皮骨 54 → 56；胸侧与腋下修正、手型与小指修复、前脚掌高屈修正 |
| 可摆关节 | 20 → **22**（V5 的 20 个不变 + 2 个前脚掌）。V5 姿势四元数仍可直接用，前脚掌缺省为单位四元数 |
| `rig.json` | 加了 leftToe / rightToe 两个父子关系 |
| 更新的运行时 | `jointfix.js`、`rom.js`（前脚掌限位）、`toon-r6.js`、`ssoutline.js` |
| 新增的运行时 | `jointcorr-crossbody.js`（深交叉臂胸侧修正，jointfix 引用）、`jointcorr-forefoot.js`（前脚掌修正，jointfix 引用）、`arm-volume.js` + `arm-contact.js`（手臂贴身不穿插）、`support-pins.js`（多点支撑求解，引用 rom.js） |
| 不变 | `model/hair-v3r5.glb`、其余 jointcorr / jointtwist / wristfix 文件 |
| 没放 | 换装 `site/model/wardrobe/`（10 个 glb，约 88 MB，来源页面用 `wardrobe=1` 开启的试验功能） |

所有文件与来源仓库 `cb7ad2d` 的 `site/` 逐字节相同；sha256 见 `manifest.json`。全部 js 过了 `node --check`，相对 import 都在本目录里。

## 2. 加载

three.js r170，glb 用了 `EXT_meshopt_compression` + `KHR_mesh_quantization`，要 `MeshoptDecoder`。顺序与 Pose Studio 页面 app.js 相同：

```js
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.loadAsync('model/coach-v6j.glb');
// glb 里骨骼是平铺的：按 rig.json 的 parent 重建层级，所有骨 quaternion.identity() 得到 T 字静止姿
const wf = installWristFix({ bones, renderer });                                   // runtime/wristfix-r3.js
const jf = installJointFix({ bones, renderer, skinned, json: gltf.parser.json });  // runtime/jointfix.js
// 两者包一层 renderer.render 自动驱动；CPU 读蒙皮顶点前手动调 wf.update()、jf.update()
applyToon({ scene, root, bones, skinned, grid, floor, renderer, camera });          // runtime/toon-r6.js
```

toon-r6.js 里发型路径是 `./model/hair-v3r5.glb`，接入时按实际目录改。上一版备份目录 `coach-v6j-joint-r3m` 在 PR #57 分支，不在 main。另外：

- 每帧写 22 个关节的局部四元数（多 leftToe / rightToe）；不写前脚掌就保持静止位。
- `arm-contact.js` / `support-pins.js` 是摆姿势工具用的，渲染已定姿势时可以不装。

## 3. 请 Pose-Hub 核对

1. 现有动作库（V5 四元数，20 关节）在 r3 上是否原样可用，前脚掌缺省是否自然。
2. 22 关节在 Pose-Hub 的 spec / 分享码 / 导出链路里要不要接、怎么接。
3. 和 V5 出片对比样片，确认外观变化是否可接受（换模型等于全库外观变化，要开哥定）。

## 4. 规则

- 冻结：不在这里改文件。新版本另建目录。
- 不影响现有渲染：没有任何 loader、spec、指针引用本目录。
