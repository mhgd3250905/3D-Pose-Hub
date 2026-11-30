# Pose-Hub r2-v39 审核交接

截至 2026-11-30，审核已收尾。请从 [最终总表](final-review-summary.md) 查阅 40 个动作的最终入口，以及 [第一份 19 项](release-checklist.md) 和 [第二份 16 项](release-checklist-02.md) 的配方指纹。整片由 Codex-3D-渲染负责，输出目录是 `F:/动作产物/r2-v40-candidates/`。这些原生样帧是本轮审核依据，整片仍需验收。

动作候选源码在分支的 `catalog/production/*/visual-audit-candidates/` 和 `drill-anim/specs/`。清单中的 Git 提交和配方 SHA-256 固定了审核版本。样帧记录使用历史渲染宿主，内含本机路径以标识证据来源。

反向平板的固定入口、配置和 240 帧姿态随 [中立颈线复现资料](erectors-A-neutral/erectors-A-neutral-candidate.json) 放在本目录。起立满伸对照见 [椅子起立](approved-proof/h-chair-sit-to-stand.jpg)。

## 第一份中的两项复审

- [h-band-face-pull](../../../catalog/production/legacy-fix-r2/visual-audit-candidates/h-band-face-pull-va3.json) · 8 秒两轮。每轮回程 1.20 秒，伸直停 0.67 秒。V5 腕部回程峰值 13.23 mm/帧，低于现行 17.31 mm/帧。
  [face-pull-va3-phase-compare](approved-reworks/h-band-face-pull/face-pull-va3-phase-compare.jpg) · [face-pull-va3-return-pace](approved-reworks/h-band-face-pull/face-pull-va3-return-pace.jpg)
- [s-pigeon](../../../catalog/production/remaining219-r1/visual-audit-candidates/s-pigeon-rear-knee-va3.json) · 取样后膝距垫 0.71 mm，后鞋距垫边至少 9.76 mm。身体和三处支撑前移 36 mm，前膝角度保持。32.6° 机位另有同动作对照。
  [approved-camera-contact-va3](approved-reworks/s-pigeon/approved-camera-contact-va3.jpg) · [same-camera-contact-va3](approved-reworks/s-pigeon/same-camera-contact-va3.jpg)

## 7 项镜头终版

| 动作 | 对照结果 | 本地提交 | 配方 SHA-256 |
| --- | --- | --- | --- |
| [s-pigeon](camera-final-7/s-pigeon/original-vs-lower-list-stretch-list.jpg) | 32.6° 低前斜，按 Hark 复核通过，人物最长边 56.6% | `ab8215e8` | `00ae4fbb92e2ce29d0b5ab2bda41116f2c2484f4d1a1722438973cdabc2e7999` |
| [o-seated-twist](camera-final-7/o-seated-twist/original-vs-recommended.jpg) | 对侧机位，双肩和转体方向更清楚 | `ab8215e8` | `034ab6adfeb708dd5d96718ba154740528d0b9b27dd747e74abbb8ffcdcb8275` |
| [t-forearm-side-plank](camera-final-7/t-forearm-side-plank/same-frame.jpg) | 主对照 f65，人物最长边 67.1% | `ab8215e8` | `23dbdc40fbffb042afde945c0390a29404eed86f82197855fd4e6311a1f41fa9` |
| [t-9090-back-knee-lift](camera-final-7/t-9090-back-knee-lift/same-frame.jpg) | 主对照 f65，人物最长边 64.8% | `7d9c7e29` | `26fd9a99f2c3679fa306d190044244110ccb495b7096018c995674e2164151ab` |
| [t-straddle-active-lift](camera-final-7/t-straddle-active-lift/same-frame.jpg) | 主对照 f65，人物最长边 54.4% | `ab8215e8` | `ae30145d24d7deacf8dee1609b9b3d87f61635fb28f025dcd69cbe7b80280655` |
| [t-straddle-planche](camera-final-7/t-straddle-planche/same-frame.jpg) | 主对照 f65，人物最长边 74.4% | `ab8215e8` | `bfc26f7b38437a60a95d77d83a4f3cabf7d37cb0688b0567526cfd4f36e6cd0b` |
| [h-db-overhead-triceps-extension](camera-final-7/h-db-overhead-triceps-extension/same-frame.jpg) | 主对照 f152，人物最长边 72.7% | `ab8215e8` | `40653a039efda4dab839694c2103004ab84868c056243d88b13ea4116cd5c55b` |

后膝抬起的规格与渲染入口固定在 `6b9d73a04aa4197351bc10fa4d8edd11d014c224`，可从远端 `codex/flare-warmup-r1` 的历史取得。把所附 [候选配方](camera-final-7/t-9090-back-knee-lift/recipe.json) 放到该宿主的 `catalog/production/flare-warmup-r1/visual-audit-candidates/` 后按配方核对。

触肩保留现行机位并记录为 P2。对比范围内的固定机位会遮住其中一次触肩的腕掌。[f26、f87 同帧对照](known-limitations/P2-rotator-cuff-A/fixed-camera-handoff.jpg)

## 下一轮 7 项审核记录

6 项通过，扶椅弓步保留现行机位。[通过项及指纹](release-checklist-02.md)

1. [内收肌前扫](next-round-7/01-adductors-C/original-vs-candidate.jpg)。先对照动作候选，原机位能看清左脚从支撑脚前扫过。
2. [移墙后的脚踝背屈](next-round-7/02-h-knee-wall-dorsiflexion-native/same-frame.jpg)。墙前移 55.56 mm，侧面能看清膝触墙和前脚跟。
3. [扶椅弓步](next-round-7/03-o-stand-lunge/camera-options.jpg)。近正面与前斜共试 12 个机位，建议保留发布机位。
4. [扶椅踝内翻](next-round-7/04-o-supported-ankle-inversion/o-supported-ankle-inversion-outsideThreeQuarter.jpg)。保留全身画幅，图内放大工作右脚。
5. [扶椅踝外翻](next-round-7/05-o-supported-ankle-eversion/o-supported-ankle-eversion-outsideThreeQuarter.jpg)。与内翻使用相同的全身画幅和放大位置。
6. [无扶助星形点地](next-round-7/06-h-unsupported-star-reach-native/same-frame.jpg)。前探和后探两只鞋更容易区分。
7. [扶椅星形点地](next-round-7/07-o-supported-star-reach/same-frame.jpg)。仍可见扶椅掌，前后探脚的轮廓更清楚。

样帧位置、原图校验值和裁剪参数随同图 JSON 记录。Git 中的 JPEG 为审核对照板。仓库全量校验停在既有的 Thomas 辅助脚本哈希差异，便携性 7 项与新增配方核对已通过。

## P2 识别问题

[道具、封面与脚部同帧对照](p2/README.md)
