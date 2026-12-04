# fitness-b1 · Pose-Hub 新健身动作第一批（沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览，未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观，
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件。所有配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 | 节奏 | 推荐机位 dir |
|---|---|---|---|---|---|
| h-decline-pushup-b1 | 脚踩椅下斜俯卧撑（b1 备选） | h-decline-pushup-b1.js（_pushup-advanced-r1） | 8 s / 2 次 | 下 2 s、底 0.1 s、推 1 s | [-0.35,0.25,1] |
| h-frog-pump | 青蛙泵臀桥 | h-frog-pump.js（o-floor-glute-bridge） | 8 s / 2 次 | 上 1 s、顶 1 s、下 1.7 s | [0.55,0.55,0.75] |
| h-plank-to-down-dog | 平板到下犬往返 | h-plank-to-down-dog.js | 6 s / 1 次 | 上 2 s、停 1 s、回 2 s | [-0.2,0.22,1] |
| h-wall-leg-swing-fb | 扶墙前后摆腿（右腿，App 镜像左腿） | h-wall-leg-swing-fb.js | 8 s / 3 次前后摆 | 约 1 s 一程 | [-1,0.2,0.25] |
| t-tabletop-leg-raise | 桌面后撑单腿上举 | t-tabletop-leg-raise.js（h-tabletop-r4） | 10 s / 左右各 1 | 上 2 s、停 1 s、下 1.7 s | [-0.35,0.3,1] |
| h-horse-stance | 马步静蹲 | h-horse-stance.js | 10 s | 下 1.6 s、保持 5.2 s（2 次呼吸起伏）、起 1.5 s | [0.45,0.22,1] |
| t-quadruped-fingertip-palm-lift | 跪姿指压抬掌心（四向） | t-quadruped-fingertip-palm-lift.js | 16 s / 4 向 | — | **未通过**，见下 |

预览：`node tools/thomas-sup/check.mjs --recipe <recipe> --frames ... --render ... --views ...`（t-quadruped-fingertip-palm-lift 需
`tools/fingers-out-r1/check.mjs`，因其 v5r2 逐帧手指形状）。

未通过：t-quadruped-fingertip-palm-lift 两轮后"朝内"方向手指翘起/成爪、头部下垂，按规则跳过，配方仅作草稿保留。

## 第二轮（2026-12-04，Hark 审稿）

- **标准俯卧撑**：用 pushup-library-r1（f7b9e6a7）的 `h-standard-pushup`，本分支已删除 `h-pushup` 配方与 spec。
- **下斜俯卧撑**：本分支版本改名 `h-decline-pushup-b1`（草稿备选），与 pushup-library-r1 的 `h-decline-pushup` **二选一，待开哥定**。
- h-frog-pump：顶端髋明显抬起（髋关节离垫约 0.33 m、大腿最低点离垫约 0.22 m，肩-髋-膝髋角约 177°），底端后脑贴回垫面
  （V5 headFlexDeg -8，头最低点 0 mm）。顶端上背最低点离垫约 66 mm（刚性头-胸限制下保证头不穿垫的折中）。
- h-plank-to-down-dog：双手向脚方向移 5 cm（平板时肩略在腕前，身体仍成一线），下犬髋角约 92°、肩角约 179°（手臂与躯干一线），
  膝 180°；下犬时脚跟部分抬起（heel 0.45），脚尖不滑。
- t-tabletop-leg-raise：headFlexDeg 已在 30 上限，改加上背屈曲（chest waist -30）让头回到中立附近。
- h-wall-leg-swing-fb：后摆约 33°（大腿）/36°（全腿），躯干随后摆前倾约 3°；前摆顶点膝 174°，过底端膝 165° 微屈过地（脚尖离地 28 mm）。
- t-quadruped-fingertip-palm-lift：本轮不动，保持跳过。
