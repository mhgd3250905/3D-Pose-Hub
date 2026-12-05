# fitness-b6 · Pose-Hub 健身动作第六批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件，未改工具（检查器 `tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。
判重：all-ids.tsv（541 行）内无 salsa / double-pigeon / crab-toe-touch / rolling-like-a-ball / roll-up 同名或高度近似（最近：`s-pigeon` 单腿鸽式、`t-crab-reach`、`t-crab-walk-in-place`、`t-roll-upper-back` 泡沫轴）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-toprock-salsa-step-slow | Breaking 萨尔萨步慢练（不跳） | h-toprock-salsa-step-slow.js | 8 s，每拍 1 s：1 右脚低位前踢 / 2 落中线→左脚抬起、髋右扭 / 3 左脚侧迈、开臂 / 4 右脚、左脚依次回位、交叉臂；5–8 镜像 | [0.55,0.18,1]（同 b5 Indian step） | 预览通过 |
| h-double-pigeon | 坐姿双鸽式 | h-double-pigeon.js | 27 s：A 侧（左胫在下）坐直 3 / 前倾 1.5 / 停 4 / 回 1 → 换侧 2.8 → B 侧同节奏 → 换回 | [0.5,0.42,1] | 预览通过 |

- 萨尔萨步：沿用 b5 的脚模型（脚掌点 + 下压角 + 朝向，踝 = 脚掌点 − L·cos(p)·前向），换脚时先落后起，任何时刻至少一脚着地；
  前踢脚掌点前移 0.66 m、踝离地 7.5 cm、下压 32°，踢腿膝 141°，支撑膝 168–175°；骨盆按支撑脚加权移 45%，踢腿时后移 4 cm、降 2 cm；髋扭 14°，胸廓回转一半；脚–地最低 0 mm。
- 双鸽式：坐骨固定（骨盆 0.17 m），双腿在世界坐标解：下胫贴地平行垫前缘，上胫叠放且与下胫平行（上踝在下膝上、上膝在下踝上），双脚勾、外缘朝下；
  上胫–下胫网格间隙：坐直 +1.8 / +2.8 mm，前倾停 −0.5 / −0.3 mm（前倾时髋关节随骨盆移动，上腿随前倾抬 13 mm 补偿）。
  坐直双手胸前合掌；前倾时双臂先前伸越过双脚、躯干到位后手掌才落垫（掌心最低 −4…−9 mm），肘 ≥170°；换侧不后仰，双手保持合掌，上腿先向前摆出再下放、新上腿向前摆入叠放（膝始终低于 0.3 m，不碰手臂）。
  胶囊级自接触报告里的 shin|thigh、forearmL|forearmR（合掌）是设计内贴合，网格间隙已核。
