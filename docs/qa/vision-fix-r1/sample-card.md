# vision-fix-r1 渲染机任务卡 · 21 片样片

本卡在 Windows 渲染机上串行生成 21 个浅色 720 × 720、30 fps 的完整循环 MP4。先完成机上正在运行的渲染，再开始这一批。以 21 个同名动作最近的渲染和编码记录合计 59.45 分钟估算，首次运行预留 **60–80 分钟**。缺依赖、磁盘不足或机器繁忙会延长耗时。

| 固定项 | 值 |
| --- | --- |
| 调度脚本工作树 | `F:\PoseHub-v3\work\vision-fix-r1-samples-driver` |
| 调度脚本 checkout | `545c2de825d2ea5356a7bd172c2077bde543d732` |
| r1 渲染内容和 toon-r6 | `d5df52f34cf57a68d21c08ec132792ce5c3c1f7f` |
| 归档输入 checkout | `db7454de2825ddf849d9cf768fe0d673c0aa0374`、`81e8ce3294187902845136b7794ef5c863c3b821` |
| 三棵渲染源工作树 | `F:\PoseHub-v3\work\vision-fix-r1-sample-sources\d5df52f`、同目录 `db7454d`、`81e8ce3` |
| 输出根目录 | `F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1_d5df52f` |
| 唯一的 QA 交付分支 | `qa/vision-fix-r1-samples` |

## 范围

9 个 r1 配方为 `h-db-rdl`、`h-floor-nordic-hand-reset`、`h-kneeling-instep-stretch`、`h-kneeling-thread-needle`、`h-sumo-pry`、`h-supine-bilateral-leg-raise`、`o-stand-quad`、`t-chair-support-hold`、`t-straight-arm-side-plank-switch`。按各自配方选用原渲染入口和裆部设置。

另 12 片取自 [08 命中表](08-library.md)。`h-chair-lat`、`h-dd-shoulder`、`h-good-morning`、`hip-flexors-A`、`s-seated-fold`、`t-lsit-tuck`、`t-lsit-vsit-circles`、`t-pike-hold`、`t-vsit` 使用 `db7454d` 归档。`obliques-A`、`t-seated-straddle-lifts`、`t-straddle-hold` 使用 r2-v24 继承的 `81e8ce3` 母版。这两棵独立归档工作树中只替换 `tools/v5/runtime/toon-r6.js`。逐片的配方、渲染入口、参数和帧数均已固定。[21 项执行清单](../../../tools/vision-fix-r1/sample-plan.json)

## 上机

使用已配置 Git、Node、Python 3.10+（Pillow、numpy）、ffmpeg、ffprobe、Playwright 和 Chromium 的渲染机。脚本复用机器既有依赖目录 `E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110`，核验依赖锁并读取该工作树的 `drill-anim/config.json`。仅在新建的三棵源树中准备本地配置和依赖链接。

在 PowerShell 运行一次以下准备步骤。重启后可原样重跑。已存在的调度工作树必须是下列独立检出且内容干净。

```powershell
$ErrorActionPreference = 'Stop'
$repo = 'E:\AII-3D\3D-Pose-Hub'
$driver = 'F:\PoseHub-v3\work\vision-fix-r1-samples-driver'
$driverSha = '545c2de825d2ea5356a7bd172c2077bde543d732'
git -C $repo fetch origin
if ($LASTEXITCODE -ne 0) { throw 'fetch 失败' }
foreach ($sha in @($driverSha, 'db7454de2825ddf849d9cf768fe0d673c0aa0374', '81e8ce3294187902845136b7794ef5c863c3b821')) {
    git -C $repo cat-file -e "$sha^{commit}" 2>$null
    if ($LASTEXITCODE -ne 0) {
        git -C $repo fetch --no-tags origin $sha
        if ($LASTEXITCODE -ne 0) { throw "缺少已固定的提交 $sha" }
    }
}
if (!(Test-Path -LiteralPath $driver)) {
    git -C $repo -c core.autocrlf=false worktree add --detach $driver $driverSha
    if ($LASTEXITCODE -ne 0) { throw '创建样片工作树失败' }
}
Set-Location -LiteralPath $driver
if ((git rev-parse HEAD) -ne $driverSha) { throw '调度工作树 SHA 不符' }
if ((git branch --show-current) -or (git status --porcelain)) { throw '需要干净的 detached 调度工作树' }
python -B tools/vision-fix-r1/produce.py --check-plan
if ($LASTEXITCODE -ne 0) { throw '配方或来源预检失败' }
```

**首次出片只运行这一条 produce 命令。**

```powershell
python -B tools/vision-fix-r1/produce.py
```

**断电、中断或 QA 推送失败**时，回到同一调度工作树，用下面这一条续跑。首次命令遇到已有输出目录会停止。`--resume` 要求原目录内的渲染提交、脚本提交、计划、描边代码指纹均匹配。每个已完成样片逐个校验 SHA-256，损坏或未完成的动作在新尝试目录重做。全部样片均已通过时，仅重建并核对 QA。遇到仍在运行的渲染进程，先等其退出；失败时保留原始日志和现场。

```powershell
python -B tools/vision-fix-r1/produce.py --resume
```

## 产物与回报

`samples\<id>.720.mp4` 为本机样片，共 5,220 个播放帧。21 个独立 QA 末帧只用于校验。母帧、合成中间件和日志保存在 `_attempts\<id>\<尝试编号>\`。全部 21 片通过帧数、编码与文件指纹验证后，脚本从每片实取首、中、末帧，生成 `_qa\overview.jpg` 和 `_qa\qa.json`。

脚本只向 `qa/vision-fix-r1-samples` 普通推送这两个 QA 文件。首次提交无父提交，后续沿同一 QA 历史快进；遇到竞争或不兼容的现有分支则停止。MP4 与母帧留在本机。此次授权到样片 QA 为止；媒体上传、pack 发布、指针切换、合并和打 tag 均不在执行步骤内。

成功后在派单的飞书原话题贴最后一行 JSON，并按此格式回报：

```text
vision-fix-r1 样片 21/21｜播放帧 5220｜渲染 d5df52f34cf57a68d21c08ec132792ce5c3c1f7f
调度 <producer>｜累计单片渲染与编码 <renderSeconds> 秒｜本机样片 <samples>
QA qa/vision-fix-r1-samples @ <qaCommit>｜总览 https://github.com/mhgd3250905/3D-Pose-Hub/blob/<qaCommit>/overview.jpg
```

失败时在原话题回报失败动作或阶段、最后一条错误和对应日志路径，注明已完成片数。
