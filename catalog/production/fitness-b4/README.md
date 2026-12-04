# fitness-b4 · Pose-Hub 健身动作第四批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观
（非 AF r5/r6）。未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件。配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-hollow-arch-roll | 空心-拱背侧滚 | h-hollow-arch-roll.js | 12 s，8 段各 1.5 s：空心保持→向左滚到俯卧→拱背保持→滚回→空心→向右滚→拱背→滚回 | [1,0.75,0.25] | 预览通过 |
| h-db-floor-press | 仰卧屈膝哑铃地板卧推 | — | — | — | **跳过**：库内已有 `h-db-floor-press`（r2-v40/main） |
| h-glute-bridge-march | 臀桥交替抬腿 | — | — | — | **跳过**：库内已有 `h-bridge-march` 臀桥交替踏步（r2-v40/main） |
| h-dead-bug-db | 双手捧哑铃死虫 | — | — | — | **跳过**：库里哑铃只能单手挂在一只手上，没有双手捧一只哑铃的模型（goblet 模型是壶铃）；且与 `w-dead-bug` 高度近似 |

- 空心-拱背侧滚：t-hollow-rock 坐标系（仰卧、头 -Z、左 +X）；绕世界 Z 滚 r，所有屈伸轴取身体侧轴 Rz(r)·X，形态 s（0 空心 → 1 拱背）随 |r| 在过侧面时打开。
  空心取 t-hollow-rock 中位姿态，拱背仿 h-superman。骨盆高度按 |r| 查表（逐帧实测最低点 −6…+6 mm），横移 0.44 m 近似滚动弧长；过侧面时双臂内收 21° 贴耳，防下侧手臂扎垫。
- 预览检查器：`tools/thomas-sup/check-b3.mjs`（b3 副本，未改）。
