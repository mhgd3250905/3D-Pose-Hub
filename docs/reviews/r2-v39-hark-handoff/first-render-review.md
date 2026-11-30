# r2-v40 首批整片复核

开哥 14:35 复核 26 个整片版本。24 个版本获认可，分腿水平支撑采用现行整片，过头臂屈伸的后侧机位获认可并单独检查手臂与头部。

批次清单为 `F:/动作产物/r2-v40-candidates/manifest.json`，SHA-256 `c02b36ef976d8979b9d82926ff9b4ae47aa33aaa8a190c391f0759c7e2b91cff`。26 份母版清单、130 个候选输出文件和 78 个现行媒体文件的指纹均已回读核对。

- `t-straddle-planche` 沿用 r2-v19 发布版。旧机位方向 `[1, 0.2, 0.3]`，比例 `1.15`。旧配方 SHA-256 `847da774e97bfdd77b04a620e5a81a612335fc5f498f147fe9b7f78685fbc4d9`。[旧机位配方](../../../catalog/production/thomas-supplement-r1/recipes/t-straddle-planche.json)
- `h-db-overhead-triceps-extension` 采用确认的后侧机位。机位配方 SHA-256 `40653a039efda4dab839694c2103004ab84868c056243d88b13ea4116cd5c55b`。原版发现相交。右臂外移 10° 后单项重渲，开哥 14:58 已认可整片。

## 过头臂屈伸 V5 逐帧实测

以首批后侧候选的实际 V5 骨骼姿态和可见三角面计算。播放帧 f0–239，每秒 30 帧。上臂、肘、前臂按蒙皮分区，分别和头部三角面测距离及相交。首尾接合另核对 f240。

| 与头部比较 | 原版最小距离 | 原版相交帧 | 修正版最小距离 | 修正版相交帧 |
| --- | --- | --- | --- | --- |
| 右上臂 | 11.01 mm（f60） | 0 | 44.17 mm（f60） | 0 |
| 右肘 | 0.00 mm | f0–239 | 12.83 mm（f28） | 0 |
| 右前臂 | 0.00 mm | f0–239 | 11.62 mm（f136） | 0 |
| 左上臂 | 176.83 mm | 0 | 176.83 mm | 0 |
| 左肘 | 359.38 mm | 0 | 359.38 mm | 0 |
| 左前臂 | 394.77 mm | 0 | 394.77 mm | 0 |

修正候选的 240 个播放帧均达到 10 mm，握拳与哑铃也无相交。右臂绕肩向外约 10°，实际肘点向外约 44 mm、上移约 7 mm。肘屈伸角最大变化 0.012°，下放时哑铃仍在头后。后侧机位和裁切沿用首批设置，检查了 10 个实际渲染样帧。

通过配方 SHA-256 `78fcce2448a170ab3e410b6e1fcfe7e5eac442a67ad9869c7a18716cd1281504`，规格 SHA-256 `2d1c2a8c47f57f451041c6835fd6fc8d125d1097a9c9aaa34a645aea5c02bedd`。[通过配方](../../../catalog/production/legacy-fix-r2/visual-audit-candidates/h-db-overhead-triceps-extension-head-clearance-va1.json)

[同机位对照](first-render-review/same-rear-camera-10deg.jpg) · [原版逐帧数据](first-render-review/baseline-arm-head-240.json) · [修正版逐帧数据](first-render-review/candidate-arm-head-240.json) · [动作要领核验](first-render-review/movement-cue-validation.json)

候选规格及模型来源核对通过，便携性 7 项通过。仓库全量检查仍停在既有 `_thomas-sup-wrist-r2.mjs` 哈希差异。

## 过头臂屈伸单项重渲

已使用通过配方和锁定的后侧机位单独重渲 `h-db-overhead-triceps-extension`，30 fps、240 个播放帧。开哥 14:58 认可该整片。重渲清单 SHA-256 `1f3fa3ca3a8ce09bf3d9ab3f36d9a8c57d5af3765945182112191059801c230b`，视频 SHA-256 `ec17c34a7ca67e27a0939a4b81f02f04e44c8e04c2059100cfdf72c9d4ca927b`。[复测与机位参数](first-render-review/native-replay-validation.json)

## 首批认可的 24 个整片版本

以下是该批次的整片版本。鸽子式在首批中有原机位和已认可的新机位两个版本，交接使用包含 VA3 动作和 32.6° 机位的版本。
首批移墙背屈使用原机位，侧视合成配方继续按第二份清单验收。

| 动作 ID | 本轮认可的版本 | 类别 |
| --- | --- | --- |
| `h-kneeling-pushup` | h-kneeling-pushup-visual-r1 | 动作 |
| `n-leg-circles` | n-leg-circles-va1 | 动作 |
| `w-bird-dog` | w-bird-dog-va1 | 动作 |
| `n-straddle-fold` | n-straddle-fold-va1 | 动作 |
| `o-chair-knee-extension` | o-chair-knee-extension-va1 | 动作 |
| `h-band-leg-out` | h-band-leg-out-va1 | 动作 |
| `abs-B` | abs-B-va1 | 动作 |
| `erectors-C` | erectors-C-va1 | 动作 |
| `hip-abductors-B` | hip-abductors-B-va1 | 动作 |
| `n-half-split` | n-half-split-va2 | 动作 |
| `o-seated-ham` | o-seated-ham-va1 | 动作 |
| `quadriceps-C` | quadriceps-C-va1 | 动作 |
| `h-wall-straddle` | h-wall-straddle-va1 | 动作 |
| `h-chair-sit-to-stand` | h-chair-sit-to-stand-va1 | 动作 |
| `h-knee-wall-dorsiflexion-native` | h-knee-wall-dorsiflexion-native-va1 | 动作 |
| `erectors-A` | erectors-A neutral / align | 动作 |
| `h-good-morning` | h-good-morning-va2 | 动作 |
| `h-band-face-pull` | h-band-face-pull VA3 | 动作 |
| `s-pigeon` | s-pigeon VA3 · 原机位 | 动作 |
| `o-seated-twist` | o-seated-twist-camera-va1 | 镜头 |
| `t-forearm-side-plank` | t-forearm-side-plank-camera-va1 | 镜头 |
| `t-9090-back-knee-lift` | t-9090-back-knee-lift-camera-va1 | 镜头 |
| `t-straddle-active-lift` | t-straddle-active-lift-camera-va1 | 镜头 |
| `s-pigeon` | s-pigeon VA3 · 32.6° 低前斜 | 镜头 |

[最终总表](final-review-summary.md) · [第二份清单](release-checklist-02.md)
