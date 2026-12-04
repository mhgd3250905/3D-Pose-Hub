# fitness-b5 · Pose-Hub 健身动作第五批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件，未改工具。配方 `reviewed/releaseEligible=false`。
判重：all-ids.tsv 内无同名/高度近似（最近的 `h-breaking-six-step-slow` 是地面 footwork；`h-plank-to-down-dog` 脚不动；`h-slider-body-saw` 前后锯不折体；`h-plank-side-step` 只侧点地不移动）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-toprock-indian-step-slow | Breaking Indian Step 慢练（不跳） | h-toprock-indian-step-slow.js | 4 s，4 拍各 1 s：1 右脚越过左脚前落脚掌、开臂 / 2 收回、交叉 / 3 左脚越步、开臂 / 4 收回 | [0.55,0.18,1] | 预览通过 |
| h-towel-slider-pike | 毛巾滑行直腿折体 | h-towel-slider-pike.js | 6 s，2-1-2：平板 0.5 → 滑入 2 → 倒 V 停 1 → 滑回 2 → 0.5 | [-0.15,0.2,1] | 预览通过 |
| h-lateral-plank-walk | 直臂平板横向行走 | h-lateral-plank-walk.js | 6 s，每步 1 s：右 3 步（右手右脚先出 0.05–0.5 s，左手左脚跟 0.5–0.95 s）→ 左 3 步回原位 | [-0.85,0.75,0.45] | 预览通过 |

- Indian Step：脚用"脚掌点 + 脚尖下压角 + 朝向"描述，踝 = 脚掌点 − L·cos(p)·前向，抬跟/落跟时脚掌点不动。越步脚先向前、再横越，回程原路返回；
  支撑脚全程不动（脚尖/踝漂移 0 mm），两小腿轴线最近 178 mm（不擦腿）。双膝微屈 158°，越步腿膝 117–124°；骨盆向支撑脚移 3 cm、随步转 16°，胸廓回转一半。
  双臂：交叉时右前臂在下、在前，两前臂错开（胶囊间隙 16 mm），打开时肘约 128°。不跳，脚离地最高 5.5 cm。
- 毛巾滑行折体：毛巾用薄扁方块（mat 道具，0.2×0.36 m，跟随双脚）。脚尖压角固定 78°，脚尖与毛巾一起滑（脚尖点 x 1.20 → 0.72 m），手不动；
  髋先起、脚后滑（回程脚先出），倒 V 髋角 80°，肩–腕水平偏差 −3.8…+3.5 cm，肘 ≥178°、膝 ≥174°；脚尖在毛巾面上 −1.6…+0.9 mm。
- 平板横向行走：同侧手脚同时抬起横移 16 cm（手抬 2.5 cm、脚抬 3.2 cm），先抬再移再落，落点不滑（落地时手 x 漂移 0 mm，脚 0.9 mm）；
  抬起侧身体绕长轴翻 6°（以支撑侧手脚为支点），抬起的手臂肘仍 ≥178°，膝 ≥174°，俯视髋不扭。机位改为前上 3/4（原候选建议后上 45° 会挡住双手）。
- 共同：floor 模式手掌最低点 −4…−7 mm（库标准地面手姿，同 b1 平板到下犬）；预览检查器 `tools/thomas-sup/check-b3.mjs`（未改）。
