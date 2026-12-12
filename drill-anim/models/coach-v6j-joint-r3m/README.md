# coach-v6j-joint-r3m：Pose Studio 关节优化新人体（备份与交接）

> 状态：**候选 / 备份**。还没经开哥视觉验收，没接入 Pose-Hub 渲染，也不是生产模型。
> Pose-Hub 现在出片仍然用 **V5**（`tools/v5/`，coach-v3r3-wristfix）。本目录只做存档和交接，不改任何指针（`current-production.json` 等都没动）。

## 1. 这是什么

Pose Studio（pose.uuugk.win 的编辑器）在 2026-12-03 到 12-07 做的「关节优化」新人体模型 **coach-v6j**，取的是 joint 预览现在部署的那版：

| 项 | 值 |
|---|---|
| 来源仓库 | pose-studio `main` @ `055da45`（2026-12-10 生产版；上一版是 model-joint-r1 @ `66cfbf8`） |
| 部署 | 生产 **ae74e1ae**（https://pose.uuugk.win/，2026-12-10）；上一版 joint 预览 c887cb34 |
| 打包日期 | 2026-12-07 |
| three.js | r170（需要 `MeshoptDecoder`，glb 用了 `EXT_meshopt_compression` + `KHR_mesh_quantization`） |
| 校验 | 本目录 17 个模型/运行时文件的 md5 与生产 ae74e1ae 部署清单（来源仓库 `deploy/md5/ae74e1ae-r4-prod.MD5SUMS`）逐个相同；sha256 见 `manifest.json` |

和 V5 相比，新模型改的是关节处的形状和蒙皮，让大角度时「圆润、不尖折、不糖纸拧」：

- 肩 / 髋半跟随辅助骨（`ShoulderBlend1–3` 挂肩胛、`HipBlend1–5` 挂骨盆）+ 按顶点双四元数蒙皮（DQS）+ 补三角肌。
- 修正形状（morph，按关节角连续驱动）：髋/裆 corr、肘 corrE、膝 corrK、髋外展 corrA、肩 corrS / corrS3 / corrP / corrSF、腰 corrW、腰缝 corrHS、脊柱 corrSL / corrST、腋前褶 corrSA。
- 扭转分摊代理骨：颈（nt1 + nt2）、躯干（st1）、小腿 / 踝（at1）、前臂 6 节扭转链（wristfix-r3 + ft1b 份额）。
- 生理限位 `rom.js`（swing-twist 判定，纯数学，不依赖 three）。

**骨架与 V5 完全一致**：20 个可摆关节的骨名、静止位、逆绑定矩阵、层级逐值相同，所以 V5 的姿势四元数 / 分享码可以直接用在 v6j 上，不用换算。新增的辅助骨不进关节表、不进分享码。

## 2. 目录

```
model/coach-v6j.glb      新人体（54 根蒙皮骨，运行时配置都在 glb 的 extras.jointFix 里）
model/hair-v3r5.glb      默认发型 spiky（toon-r6.js 按 ./model/hair-v3r5.glb 加载）
runtime/wristfix-r3.js   手腕/前臂：前臂代理骨 + 6 节扭转链 + 2 腕弯骨
runtime/jointfix.js      关节优化总入口：辅助骨、DQS、修正形状驱动、扭转代理骨
runtime/jointcorr*.js    各组修正形状的权重函数（jointfix.js 引用）
runtime/jointtwist-*.js  颈 / 躯干 / 小腿 扭转分摊角函数（jointfix.js 引用）
runtime/rom.js           生理限位（可选，摆姿势工具用；渲染已定姿势时不需要）
runtime/toon-r6.js       日漫两阶平涂 + 描边（v6j / V5 同一画法）
runtime/ssoutline.js     屏幕空间描边（toon-r6 默认用）
rig.json                 20 关节父子关系、坐标与四元数约定
manifest.json            来源、状态、每个文件的字节数与 sha256
```

## 3. 怎么加载（与 Pose Studio 页面 app.js 同一顺序）

```js
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.loadAsync('model/coach-v6j.glb');
// 1) 收集 bones / skinned；2) glb 里骨骼是平铺的，按 rig.json 的 parent 重建层级（bones[p].attach(bones[c])），
//    然后所有骨 quaternion.identity()，得到 T 字静止姿
// 3) 先手腕，再关节：
const wf = installWristFix({ bones, renderer });                                   // runtime/wristfix-r3.js
const jf = installJointFix({ bones, renderer, skinned, json: gltf.parser.json });  // runtime/jointfix.js
// 两者都会包一层 renderer.render，渲染前自动驱动辅助骨和修正形状；
// CPU 取样（读蒙皮后顶点）前要手动调 wf.update()、jf.update()
// 4) 画法：applyToon({ scene, root, bones, skinned, grid, floor, renderer, camera })  // runtime/toon-r6.js
```

- 每帧只写 20 个关节的局部四元数（与 V5 spec 一样），其余都由运行时按关节角算出来。
- 全部修正都是关节角的连续函数，不按姿势开关，所以逐帧播放不会跳。
- toon-r6.js 里发型路径写的是 `./model/hair-v3r5.glb`，接入时按实际目录改或在页面根放 model/。

## 4. 接入 Pose-Hub 前要知道的

1. **还没验收**：c887cb34 等开哥视觉验收；真机没测；GPU 路径没单独验证（测试都在软件渲染下跑）。
2. **出片切换要开哥定**：现在 Pose-Hub 全库成片都是 V5。换成 v6j 等于全库外观变化，要另建版本、出对比样片、开哥看过再说。
3. **已知差异（不是错）**：直跪（屈膝约 90°）新模型膝部比 V5 低约 12 mm，因为 V5 线性蒙皮膝会塌、新模型更饱满。
4. **已知问题**：
   - 跪姿分脚后坐（深屈膝 + 小腿内侧朝地）新模型比 V5 多压垫约 29 mm。根因是膝修正 corrK 在深屈时横向补宽保截面。收补宽会让膝塌（试过两版，没采用）。正解是加通用「接触压扁层」，待开哥定。
   - 颈：转头 + 低头/仰头、颈 45 + 头 45 仍有拧纹，需要加宽颈→头权重带或加颈中段扭转骨（改模型数据），待定。
   - 屈膝 90 + 小腿扭转、肩下垂内旋 90、腰屈 + 扭转：残留 B 级拧纹，见来源仓库 `docs/joint-r3/REPORT-2026-12-07.md`。
5. 显存：每个图元声明 200 个 morph target（glTF 要求同 mesh 数量一致），jointfix 安装时只保留各图元自己用的段，其余去掉。默认页面堆峰中位约 42 MB。

## 5. 去哪里找更多

来源仓库 pose-studio 分支 `model-joint-r1`：

- `docs/handoff/hark-sk/`：README / ARCHITECTURE / MODELING / PITFALLS / TOOLING / DECISIONS-AND-OPEN（完整交接文档）。
- `docs/CHANGELOG.md`（唯一台账，#30–#42 是关节优化）、`docs/VERSIONS.md`（部署号与 md5）。
- `tools/joint/<部位>/<轮次>/`：每一轮修正形状的构建、扫描与验证脚本（重建 glb 用）。
- 构建中间件大文件在 Google Drive「项目交接/Pose Studio」的 `pose-studio-joint-r3m-artifacts-20261207` 包（md5 见来源仓库 `docs/ARTIFACTS.md`）。

## 6. 本目录的规则

- 冻结：不在这里改文件。模型有新版本就另建 `coach-v6j-joint-<新轮次>/`，`manifest.json` 写新的 sha256。
- 不影响现有渲染：没有任何 loader、spec、指针引用本目录。


## 2026-12-10 更新（r4）

- 模型 glb、rig、其余运行时文件不变；只换了 4 个运行时文件：`jointfix.js`（胸背顶起/下沉 IK 联动、肩胛锁骨弧滑移）、`rom.js`（新增默认「防反折」档，原普通档改名「严格医学」）、`toon-r6.js` 和 `ssoutline.js`（平涂/水彩/油画/水粉四种画风）。
- 目录名仍是 coach-v6j-joint-r3m，内容已对齐 r4 生产版。详见来源仓库 `docs/CHANGELOG.md` #44。
