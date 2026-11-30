# r2-v40 第二批整片复核

开哥 14:58 审看 16 项，当时认可其中 15 项，并要求修正扶墙高抬膝的鞋与墙板。过头臂屈伸的单项重渲也获认可。

第二批整片来自 `F:/动作产物/r2-v40-candidates/batch2/`，`SHA256SUMS.txt` 的 85 项已回读核对。该校验表 SHA-256 为 `6601b34103fb7a270663187e82e5c8ffbbba7cda2a521fca21cdf1ac4d7511d4`。

## 扶墙高抬膝逐帧复核

现行版和已审侧视版共用同一条原生 V5 姿态。使用同一个有限厚度墙板和渲染鞋面三角形，逐帧求左右鞋到墙板的距离与相交，播放帧 f0–239。

| 部位 | 现行／原侧视最小距离 | 相交帧 | 修正后最小距离 | 修正后相交帧 |
| --- | --- | --- | --- | --- |
| 左鞋 | 287.00 mm（f0） | 0 | 282.00 mm（f0） | 0 |
| 右鞋 | 0.00 mm（首次 f25） | f25–104、f145–224，共 160 帧 | 10.74 mm（f36） | 0 |

原版右鞋小于 10 mm 的帧为 f24–105、f144–225。f36 的鞋面顶点最深进入墙板 36.48 mm。修正后左右鞋的 240 个播放帧均达到 10 mm。

按原姿势沿墙面法线后移，需要约 46.5 mm，超过左手可达余量。候选沿墙面横移 103 mm，再向原扶墙手靠近 5 mm。扶墙手的最近净空为 0.21 mm，从手掌中部取样约 2.03 mm，肘角约 168°。

墙板坐标由 `[0.32, 0, 0.515]` 调到 `[0.423, 0, 0.510]`，单位为米。人物和弹力带轨迹沿用原样，含循环接合点的 241 个原生姿态逐字节相同，扶墙手目标一致。侧面镜头沿用 FOV 32° 和裁切 `[-40, -72, 991, 959]`，核对 8 张同机位样帧。重渲 30 fps、240 个播放帧。

[同帧对照](second-render-review/hip-flexors-B-same-frame.jpg) · [逐帧数据](second-render-review/hip-flexors-B-shoe-wall-240.json) · [固定侧视机位与裁切](second-render-review/hip-flexors-B-fixed-side-camera.json)

墙板避让重渲使用 [修正配方](../../../catalog/production/remaining219-r1/visual-audit-candidates/hip-flexors-B-wall-clearance-va1.json)，SHA-256 `29d8495d06c73b68deebf30257dfefd8a36f35424479360466cb77c0567dce47`。关边光版沿用该墙位。

## 15:34 关边光版整片复核

| 动作 ID | 整片验收 |
| --- | --- |
| `hip-flexors-B` | 已认可（开哥 15:34，关边光版）。封面帧保留 f66。 |
| `h-knee-wall-dorsiflexion-native` | 已认可（开哥 15:34，关边光版）。 |

两项通过的配方见 [墙板边光清单](wall-rim-off/checklist.md)。首批与第二批合计按动作 ID 归并，已认可 **39 个动作**。

## 14:58 认可的第二批 15 项

| 动作 ID | 改动 |
| --- | --- |
| `adductors-C` | 动作 |
| `h-knee-wall-dorsiflexion-native` | 移墙和侧视 |
| `o-supported-ankle-inversion` | 局部放大 |
| `o-supported-ankle-eversion` | 局部放大 |
| `h-unsupported-star-reach-native` | 镜头 |
| `o-supported-star-reach` | 镜头 |
| `h-chair-kickback` | 材质 |
| `triceps-B` | 材质 |
| `t-wall-handstand-hold` | 材质 |
| `h-db-supported-calf-raise` | 材质 |
| `h-bulgarian` | 封面帧号 |
| `h-forward-lunge` | 封面 |
| `t-lsit-open-close` | 封面 |
| `h-db-split-squat` | 镜头 |
| `t-wall-leg-arc-swing` | 镜头 |

[第一批及过头臂屈伸复核](first-render-review.md) · [最终总表](final-review-summary.md)
