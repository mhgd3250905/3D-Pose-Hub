# r2-v40 两项墙板边光复核

11 月 30 日 15:24 批准将下列两块墙板的边光系数从 `0.35` 调到 `0`。墙板底色仍为 `#2a2c31`，暗部系数仍为 `0.52`。单项规格通过 `rimK: 0` 启用，未设置此参数的墙板继续使用 `0.35`。

| 动作 | 重渲配方和 SHA-256 | 复用的墙位、机位与裁切 | 同帧对照 |
| --- | --- | --- | --- |
| `hip-flexors-B` | [配方](../../../../catalog/production/remaining219-r1/visual-audit-candidates/hip-flexors-B-wall-rim-off-va1.json) `2efd936d2b313a74348d0d85aecbe2f5bfd32b0d8aef5918d40ce3ebf4970691` | 墙位 `[0.423, 0, 0.510]` m，沿用 [固定侧视](../second-render-review/hip-flexors-B-fixed-side-camera.json)，裁切 `[-40, -72, 991, 959]` | [f156](hip-flexors-B-same-frame.jpg) |
| `h-knee-wall-dorsiflexion-native` | [配方](../../../../catalog/production/remaining219-r1/visual-audit-candidates/h-knee-wall-dorsiflexion-native-wall-rim-off-va1.json) `de04eb852286e93427a234a98eb74751c16d54de057e76b7a942a352afdf136f` | 墙前移 55.56 mm，沿用 [VA2 侧视](../next-round-7/02-h-knee-wall-dorsiflexion-native/camera-review.json)，裁切 `[-8, -72, 1164, 1100]` | [f113](h-knee-wall-dorsiflexion-native-same-frame.jpg) |

同帧对照采用原生 V5 母帧。新旧帧的人物姿态、接触点、相机矩阵、道具投影边界及透明度完全相同。可见 RGB 差异均在墙板投影范围内。

整片交给渲染机器人2号。核对历史渲染输入后，使用本次分支里的 [墙板渲染代码](../../../../drill-anim/page/props.js) 加载新配方，文件的 LF SHA-256 为 `eb65ada66d7b3be24d06238284287b365cd1169e54d47cf5577dd1cb1cad2fe2`。扶墙高抬膝沿用 CF2 和静态 r2 权重。两项均按 30 fps 重渲，整片验收与发布状态由后续复核登记。
