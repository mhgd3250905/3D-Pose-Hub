# 当前人体制作入口

**当前本地外观基线为 `original-head-eye-soften-20261110-r1`。** 用户已确认原头型、五官和眼窝深度保留，只柔化全身与头部明暗及眼窝内部交界。批准来源见 [确认记录](body-v3/approved-look-20261110-r1.md)，入口为 `tools/preview-current-model.mjs` 和 `drill-anim/models/current-approved-look.json`。

五皮肤修复采用独立版本 `skin-coverage / 0.1.0-r1`，已完成所列技术验证，待用户视觉复核。它修复固定握持手及腕桥的全息效果和头颈材质跟随，并关闭四套非默认皮肤的边缘光。默认 realistic 延续批准效果。入口为 `tools/preview-current-skins.mjs`，新母帧入口为 `tools/skin-coverage-r1/render-masters.mjs`，来源由 `drill-anim/models/current-skin-coverage.json` 固定。详见 [皮肤修复记录](body-v3/skin-coverage-r1-20261110.md)。

完整实现位于 `E:/AII-3D/3D-Pose-Hub-worktrees/human-polish-v3-20261110` 的 `codex/skin-coverage-r1-20261110` 分支，固定源码为 `3b74fb565f0195dbf16e6c34aafdb6f261fcf785`。主目录基于历史 v2 快照 `36e1bb6`，仅保存当前入口和版本说明。缺少新版来源时使用完整工作树。动作 recipe 负责选择人体、动作修订和左右手型，v2plus rc2 全局配方适用于沿用该配置的流程。

`faceless-head-r1`、`head-detail-simplify-r1` 和旧 v2plus 美化试验保留历史身份。关节优化另交接，当前外观版本是接手时的对照基线。

先在该工作树执行以下命令，再按同一 recipe 渲染。

```powershell
node tools/model-version.mjs --recipe catalog/production/remaining219-r1/recipes/h-squat.json
```

当前深蹲配方绑定 `training-human-v3-armfix / 0.1.0-r2`、`h-squat-r2-sc1-kn1` 和双手 `relaxed`；哑铃弯举通过固定 WebXR 握持及腕部适配器加载；猫牛沿用 native `palm-floor`。各动作以自身 recipe 为准。原配色底层参数由 `tools/action-package-v3/skins/realistic.json` 定义，包含 pump-r1 和 body rim 0.5。当前本地外观按上方版本入口加载。

版本报告须包括 Git 提交、recipe/spec 哈希、人体及手部来源、左右手模式、适配器、实际渲染证据和独立外观版本。单看 `V2P_Base_Hands` 名称不足以区分多个手部版本。正式切换或合入以前，历史默认配置继续保留其原身份。
