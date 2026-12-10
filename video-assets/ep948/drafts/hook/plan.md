# EP.948 @hook 草稿 · sit-slouch（久坐塌腰）

状态：**草稿，等开哥验收**。按任务书铁规矩第 7 条，正式 720 px 素材没有渲，验收后再出。

## 做了什么

库里没有「坐着慢慢塌腰」的动作，所以这是新动作 `sit-slouch`：

- 坐姿底子照抄库内 `o-seated-glute-squeeze`（坐姿等长夹臀）：同一把椅子、双手放大腿、脚位不变，只换躯干时间线。
- 0–1.2 s：坐定不动（标准坐直）。
- 1.2–4.0 s：慢慢塌腰——骨盆后倾 10°、腰屈 35°（躯干前塌 25°）、骨盆后移 3 cm；余弦缓入缓出，结尾停在塌腰姿势，不回卷。
- 头颈随胸椎走（这个 rig 头颈与胸刚性，没有单独的头部控制）；双手始终放大腿；椅子不动。
- 机位：q34 斜前全景，从人的右前方看 → 人朝画面右（和本期侧面镜头「人朝画面右」一致）；`cameraScale 1.2`，上方留出大字和计时环的位置。
- 模型/画法：V5-toon（`training-human-v3-armfix@0.1.0-r2`），和库内成品一致。规格与配方见 `video-assets/ep948/specs/sit-slouch.js`、`video-assets/ep948/recipes/sit-slouch-q34.json`。

## 草稿文件（都在本目录）

| 文件 | 内容 |
|---|---|
| `key-01_seated_f000.png` … `key-05_slouch_f119.png` | 5 张关键帧（720 px，深色底，底部标帧号/时间/阶段） |
| `sheet.png` | 5 张关键帧拼图 |
| `hook.draft-preview.dark.mp4` | 低清动态预览（360 px，120 帧 4 s，深色底，直接能看） |
| `hook.draft-animatic.rgb-alpha.mp4` | 同一段的交付格式（上 RGB 白底 / 下 alpha，360×720） |
| `keypoints-sample.json` | 5 张关键帧的 12 个关节点（验证 keypoints 流程，正式版出满 120 帧） |

## 请开哥看三点

1. 塌腰幅度（躯干前塌 25°）在手机上一眼看得见吗？不够就加大。
2. 先坐定 1.2 s 再开始塌，这个节奏行不行？
3. q34 机位、人朝画面右，对不对？

## 验收后

正式渲 720 px 全 120 帧 → 合成 720×1440（上 RGB 白底 / 下 alpha）→ `hook.rgb-alpha.mp4` + `hook.kp.json` 放进工作台收件箱。
