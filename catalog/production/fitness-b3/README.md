# fitness-b3 · Pose-Hub 健身动作第三批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观
（非 AF r5/r6）。未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件。所有配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-jefferson-curl | 杰斐逊卷体（低台 + 双手轻哑铃） | h-jefferson-curl.js | 10 s，下 4 s（上背先卷、髋后折）、底 1 s、起 4 s（髋先、上背最后） | [0.95,0.18,0.5] | 预览通过 |
| h-db-windmill | 哑铃风车（右手上举，App 镜像左） | h-db-windmill.js | 8 s，下 3 s（髋先后推、躯干后折）、底 1 s、起 2 s | [0.1,0.15,1] | 预览通过 |
| t-kneeling-fingertip-plank | 跪姿指尖平板 | t-kneeling-fingertip-plank.js | 9 s，掌撑 1 s、抬起 2 s、指尖保持 3 s、放回 2 s | [-0.3,0.22,1] | 预览通过 |
| h-db-renegade-row | 哑铃叛逆者划船 | — | — | — | **跳过**：库内唯一带认可握拳的哑铃（hub 固定哑铃）铃片半径约 40 mm，小于握拳包住握柄后拳面到握柄中心的距离（约 66 mm），哑铃平放地面时拳必穿地约 26 mm；改铃片尺寸需改工具 |
| h-kb-halo | 壶铃绕头 | — | — | — | **跳过**：唯一双手握铃角的模型 goblet-horns-kettlebell-r1 铃身固定在拳的小指侧（正置），做不出「倒置」握法；需新模型/工具 |

- 哑铃：`hands dumbbell-grasp` + `fixedCorrectionStack fixed-wrist-corrections-r1` + `v5.hubGraspHands`（风车仅右手，左手 `fixedDumbbellsHidden ['left']`，V5 自带张开手）。
- 杰斐逊卷体的低台用 `mat` 道具（0.27×0.29×0.12 m，`required: true`）；库里无瑜伽砖模型。
- 指尖平板手指形状用 v5r2.hands 逐帧（预览需 `tools/fingers-out-r1/check.mjs`）。
- 预览检查器副本（不改原件）：`tools/thomas-sup/check-b3.mjs`（加道具/固定哑铃最低点）、`tools/fingers-out-r1/check-ft.mjs`（加各指尖/拇指/掌心离地高度）。
