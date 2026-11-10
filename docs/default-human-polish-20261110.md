# 默认人体美化候选

> 2026-11-10 更正：本轮从旧生产分支 `36e1bb6` 的 v2plus rc2 出图，遗漏后续 armfix-r2、native 对称手及按场景选择手型的配方。上述预览仅为旧基线着色试验，撤回其作为当前人体美化候选的结论。后续应从当前动作 recipe 加载完整人体和手型，再重新评估美化，不能直接推广本补丁。

已核对 `docs/hand-r3-approval-20261023.md` 的 native-r3 用户确认、`docs/body-v3/webxr-hand-wrist-delivery-20261028.md` 的固定哑铃握持/腕接入验收，以及后续 h-squat 配方的 `training-human-v3-armfix/0.1.0-r2`、左右 `relaxed`。这些文件位于后续集成工作树。本目录的全局 `current-production.json` 保留旧版本，不能代表所有后续动作实际采用的人体。

候选版本 `1.0.0-rc3-polish.2` 叠加在冻结的 `training-human-v2plus / 1.0.0-rc2` 上，由独立预览入口启用。

改动覆盖默认原配色的头颈、躯干、四肢、手部、服装及鞋履的明暗过渡、肩部正面黑斑判断，以及表面内部异常轮廓光。全身共用连续着色规则，肌群高亮继续使用原有明暗参数。

预览入口先加载现有完整人体，再加载候选着色层。清单固定基础版本、候选脚本和预览入口的 LF 规范化 SHA-256。

运行时先启动仓库 Vite，端口与本机 `drill-anim/config.json` 中的 `app_url` 一致，再执行以下命令，输出目录必须为新目录。

```powershell
node tools/human-v2plus/preview-polish.mjs F:/PoseHub-v2-pilot/qa/my-polish-preview
```

预览包含站姿正反面、哑铃握持、深蹲和四点支撑，共五组原版/候选对照。`verification.json` 保存逐组关节位置、差值、可见网格的着色覆盖情况及浏览器错误。

本轮为全身着色候选，几何轮廓与蒙皮沿用基础版本。生产入口仍由 `current-production.json` 管理。完整循环、举臂、前臂旋转及其它皮肤仍需后续验收。预览中后加载手部可能遗漏彩色皮肤注册的路径尚未复现，本候选采用生产入口的先人体、后皮肤顺序。

## 本次结果

第一轮局部候选的六张对照帧和验证数据位于 `F:/PoseHub-v2-pilot/qa/default-polish-v2-20261110/`。实际查看了弯举 0 秒、2 秒和四点支撑 0 秒的候选图。裸露皮肤与手部的硬明暗块减少，肩部原黑斑明显改善，肩外缘仍有局部橙色细碎边，属于后续法线精修项。

三组关节坐标最大差为 0 mm，浏览器 pageerror 为零。`node drill-anim/verify.mjs`、7 项 portability 测试及 `test-material-hooks.cjs` 通过；候选脚本语法和清单哈希检查通过。候选预览只证明上述抽样帧。

全身候选 `.2` 的十张对照帧位于 `F:/PoseHub-v2-pilot/qa/full-body-polish-20261110/`。实际查看全部五张候选图，涵盖正反面、握持、深蹲和四点支撑。运行时十个可见网格均已接入着色，包括原头、颈部、新躯干、四肢、新双手及鞋面/鞋底/鞋细节。五组关节坐标最大差 0 mm，pageerror 为零，仓库校验与 7 项 portability 测试再次通过。肩缘、指间和鞋边仍有局部细碎轮廓光，几何轮廓及完整循环尚待后续验收。
