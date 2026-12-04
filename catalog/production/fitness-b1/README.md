# fitness-b1 · Pose-Hub 新健身动作第一批（沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览，未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观，
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件。所有配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 | 节奏 | 推荐机位 dir |
|---|---|---|---|---|---|
| h-pushup | 标准俯卧撑 | h-pushup.js（_floor-pushup-r1） | 8 s / 2 次 | 下 2 s、底 0.1 s、推 1 s | [-0.56,0.34,1] |
| h-decline-pushup | 脚踩椅下斜俯卧撑 | h-decline-pushup-fb1.js（_pushup-advanced-r1） | 8 s / 2 次 | 下 2 s、底 0.1 s、推 1 s | [-0.35,0.25,1] |
| h-frog-pump | 青蛙泵臀桥 | h-frog-pump.js（o-floor-glute-bridge） | 8 s / 2 次 | 上 1 s、顶 1 s、下 1.7 s | [0.55,0.55,0.75] |
| h-plank-to-down-dog | 平板到下犬往返 | h-plank-to-down-dog.js | 6 s / 1 次 | 上 2 s、停 1 s、回 2 s | [-0.2,0.22,1] |
| h-wall-leg-swing-fb | 扶墙前后摆腿（右腿，App 镜像左腿） | h-wall-leg-swing-fb.js | 8 s / 3 次前后摆 | 约 1 s 一程 | [-1,0.2,0.25] |
| t-tabletop-leg-raise | 桌面后撑单腿上举 | t-tabletop-leg-raise.js（h-tabletop-r4） | 10 s / 左右各 1 | 上 2 s、停 1 s、下 1.7 s | [-0.35,0.3,1] |
| h-horse-stance | 马步静蹲 | h-horse-stance.js | 10 s | 下 1.6 s、保持 5.2 s（2 次呼吸起伏）、起 1.5 s | [0.45,0.22,1] |
| t-quadruped-fingertip-palm-lift | 跪姿指压抬掌心（四向） | t-quadruped-fingertip-palm-lift.js | 16 s / 4 向 | — | **未通过**，见下 |

预览：`node tools/thomas-sup/check.mjs --recipe <recipe> --frames ... --render ... --views ...`（t-quadruped-fingertip-palm-lift 需
`tools/fingers-out-r1/check.mjs`，因其 v5r2 逐帧手指形状）。

未通过：t-quadruped-fingertip-palm-lift 两轮后"朝内"方向手指翘起/成爪、头部下垂，按规则跳过，配方仅作草稿保留。
