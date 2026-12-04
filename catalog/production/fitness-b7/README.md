# fitness-b7 · Pose-Hub 健身动作第七批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件，未改工具（检查器 `tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-crab-toe-touch | 蟹式对侧手摸脚 | h-crab-toe-touch.js | 10 s：每侧 0.4 桌面 / 2 起 / 0.5 停 / 2 回；A 右腿+左手，B 左腿+右手 | [0.75,0.4,0.75]（脚侧斜前 45°） | 预览通过 |

- 蟹式对侧手摸脚：基于 h-tabletop-r4 桌面后撑（同 b1 t-tabletop-leg-raise 的髋位锁定）。抬起腿踝点绕髋走极坐标弧（-41°→101°，腿长 0.59→0.832 m，前 45% 伸直），膝 180°；
  对侧手掌为世界坐标 palmAt 目标，绕肩 slerp 摆起（中段上抬越过躯干，不贴着躯干扫），掌心贴抬起腿小腿中段（距髋 0.60 m），停顿时手–小腿网格间隙 −0.2 / −0.5 mm（7–8 接触格）；
  伸手同时胸廓卷起 +26°、向支撑手侧转 20°，触腿时肘 153°；髋抬高 2 cm 不塌；支撑手、支撑脚全程漂移 0 mm。脚–地最低 −6 mm 为 h-tabletop 底座原值（b1 已接受）。
