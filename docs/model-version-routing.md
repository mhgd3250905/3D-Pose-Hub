# 当前人体制作入口

**当前已确认基线：`original-head-eye-soften-20261110-r1`。** 用户已确认并要求保存。统一入口 `tools/preview-current-model.mjs`，批准指针 `drill-anim/models/current-approved-look.json`，记录见 `docs/body-v3/approved-look-20261110-r1.md`。本目录若仍缺批准版本的源文件，入口会拒绝运行；请使用下述正确工作树，禁止回退旧模型或按文件时间猜“最新”。

2026-11-10 后续眼窝要求：保持眼窝深度和形状，只柔化内部锐利交界。增量候选 `eye-socket-soften / 0.1.0-r1` 在同一工作树的 `codex/eye-socket-soften-r1-20261110` 分支；入口 `tools/eye-socket-soften-r1/preview.mjs`，局部平滑法线与凹陷暗色，顶点位置、拓扑和蒙皮不变。验证记录见该工作树 `docs/body-v3/eye-socket-soften-r1-20261110.md`。

2026-11-10 头部最新要求：保留原头型与全部五官，仅平滑明暗。当前候选为 `head-surface-smooth / 0.1.0-r1`，在下述同一工作树的 `codex/head-surface-smooth-r1-20261110` 分支；使用 `tools/head-surface-smooth-r1/preview.mjs`。`faceless-head-r1` 和 `head-detail-simplify-r1` 均已停止，禁止作为默认头或继续制作。具体来源及验证见该工作树的 `docs/body-v3/head-surface-smooth-r1-20261110.md`。

此目录的 `36e1bb6` 基础属于 2026-10-22 历史生产快照。2026-11-10 早先美化预览误用了这里的 v2plus 默认人体，相关候选已标记 `superseded-wrong-baseline`。

本轮版本管理与正确基线美化在分支 `codex/human-polish-v3-20261110`，基础提交为 `36550dd755056e3769552bd24a3ffb5c3f20a668`。本机工作树为 `E:/AII-3D/3D-Pose-Hub-worktrees/human-polish-v3-20261110`，检查工具为其中的 `tools/model-version.mjs`。这些是本地修订来源，公开发布身份应读取对应发布包回执。

先在该工作树执行以下命令，再按同一 recipe 渲染。

```powershell
node tools/model-version.mjs --recipe catalog/production/remaining219-r1/recipes/h-squat.json
```

当前深蹲配方绑定 `training-human-v3-armfix / 0.1.0-r2`、`h-squat-r2-sc1-kn1` 和双手 `relaxed`；哑铃弯举通过固定 WebXR 握持及腕部适配器加载；猫牛沿用 native `palm-floor`。各动作以自身 recipe 为准。默认原配色的实际生产外观读取 `tools/action-package-v3/skins/realistic.json`，包含已确认的 pump-r1 和 body rim 0.5。

版本报告须包括 Git 提交、recipe/spec 哈希、人体及手部来源、左右手模式、适配器、实际渲染证据和独立外观版本。单看 `V2P_Base_Hands` 名称不足以区分多个手部版本。正式切换或合入以前，历史默认配置继续保留其原身份。
