# 任务卡：r2-v40 **只切 dev 与 af-plans/dev**：共享 `pack/channels/dev.json` → r2-v40，再把 AF 渠道 `pack/channels/af-plans/dev.json` → r2-v40（每个对象写一次 → 回读 → SDK 预检，不过就只回滚这个对象并停下；beta / stable 不动）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-30 15:45 主聊天「同意 我授权了」：视觉审核修复发 r2-v40，**只切 dev 与 af-plans/dev**；beta / stable 不动（仍 r2-v32），合并、tag 仍先问。
前提：`PUBLISH-R2-V40.md`（同目录）已做完，H 步回报了 `catalog.sha256` / `catalog.bytes`，十一个本地预检全过，线上 online / channels 核对通过（104 个新媒体 + 4 个目录文件已在线上）；hark-sk 看过回报后派本卡。
结构照抄 `tools/airflare-r2-v39/publish/POINTER-R2-V39-DEV.md`，只换版本、切换前原字节和预检期望值：两个对象都是**覆盖**（If-Match），都只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键，
`plans` 原样（共享 = flare-plans-r5；AF = af-plans-r1，其 min_catalog_pack r2-v34 ≤ r2-v40，SDK 放行）。回滚两个对象都写回切换前原文（= r2-v39；不删除任何对象）。
r2-v40 不动 breaking-airflare（AF 的轨道 / 循环 / 形变包仍是 r2-v39 对象），只换 39 个动作的成片 / 封面 / 缩略图 / 封面帧（32 个三样全换、4 个只换成片、2 个换封面 / 缩略图与封面帧、1 个只改封面帧；Flare、HipLab 共用 pack，切 dev 后它们的 dev 版本也会读到新片）。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v40 切 dev 第 X 步」+ 该步要求回报的内容（原样，不加评价）。**只回报，不评价。**
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。同一个问题第二次出现（哪怕按本卡允许的等待重跑之后）：立即停下回报，不再试。**
**本卡所有命令在同一个 PowerShell 窗口里依次跑**（变量都在 0 / A 步设好；中途换了窗口就先把「变量」那一段原样再跑一遍）。

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/r2-v40-publish`（与 PUBLISH-R2-V40 同一提交，派卡消息给 40 位） |
| 新 pack | `r2-v40`：`pack/r2-v40/catalog.json` 字节数 / SHA = PUBLISH-R2-V40 H 步回报值（派卡消息写成 `$CS` / `$CB`） |
| 对象 1：`pack/channels/dev.json` | 切换前（写死，= `live-before/dev-pointer.json`，2026-11-30 15:5x CST 读）：r2-v39 + flare-plans-r5，`d8dcc7d3324d633e2c97a233981baf15534240f7c03a18bd5b6274ef5122b4e2`（551 B）。新内容 = 原文只换 5 个键，`plans`（flare-plans-r5，min_sdk 1.0.2）原样 |
| 对象 2：`pack/channels/af-plans/dev.json` | 切换前（写死，= `live-before/af-dev-pointer.json`，同时读）：r2-v39 + af-plans-r1，`3fbc3fa0bee782a5ebff7f3a52ba9ed551a860bc7815007678860274fb582d3c`（543 B；= 对象 1 切换前原文只差 plans）。新内容 = 原文只换同样 5 个键，`plans` = `{"version": "af-plans-r1", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json", "bytes": 111351, "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "min_sdk": "1.0.2"}` 原样（= 对象 1 新内容只差 plans） |
| 不动 | `pack/channels/beta.json`、`stable.json`（r2-v32 + flare-plans-r5，`ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`）；`pack/channels/af-plans/beta.json`、`stable.json`（404，保持 404）。脚本每步都核 |
| 写入方式 | 两个对象一样：先只读 GET 取 ETag（R2 弱 ETag `W/"…"` 正常，**非空即可**），再带 `If-Match` PUT **一次**；字节原样、Content-Type `application/json`；412 或任何失败**不重试**，停下回报 |
| SDK 预检 | 对象 1：目录六版（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4，40 位见 PUBLISH-R2-V40 固定值）`r40_preflight_test.dart` + Flare plans 四版（1.0.2 起）`plans40_preflight_test.dart`；对象 2：1.0.4（bc1055e8）一版 `afplans40_preflight_test.dart` |
| 回滚 | 对象 1：写回 `$V\rollback\dev.json`（= `d8dcc7d3…`，r2-v39）；对象 2：写回 `$V\rollback\af-dev.json`（= `3fbc3fa0…`，r2-v39）（If-Match 覆盖一次；**不删除**） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v40`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\r2-v40-pointer`（**保留**） |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{dev,af-dev}.json`（要写的新内容）、`rollback\{dev,af-dev}.json`（回滚内容）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **只写 `pack/channels/dev.json` 与 `pack/channels/af-plans/dev.json` 各一次**（回滚时各再写一次回滚内容）。`beta.json`、`stable.json`、`af-plans/beta.json`、`af-plans/stable.json` 一个字节都不写、不新建；不删除任何对象。
- 顺序固定：对象 1 预检通过（done）后才能 gate 对象 2；工具会拒绝。两个都完成后 **停下**，不要继续 beta / stable。
- 不渲染、不上传任何其他对象；`$P` 只读，不要重跑 PUBLISH-R2-V40 的任何一步；R2 只追加、永不删除。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。**整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v40 切 dev 占用中」。

## 退出码（`pointer_r2v40.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚当前这个对象** | 按 R 节回滚，然后停 |
| 4 | gate：该对象已经是新内容（续跑） | 跳过写入，直接回读 |

## 0 / A. Git 基线 + 变量 + 测试
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
$H  = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$P  = "F:\PoseHub-v3\app-pack\r2-v40"
$V  = "F:\PoseHub-v3\work\r2-v40-pointer"
$BD = "$H\tools\r2-v40\publish\base-r2-v39"
$PT = "tools/r2-v40/publish/pointer_r2v40.py"
$CS = "<派卡消息里的 r2-v40 catalog sha256，64 位>"
$CB = <派卡消息里的 r2-v40 catalog 字节数>
$NL = [Environment]::NewLine
Remove-Item Env:R40_TEST -ErrorAction SilentlyContinue; Remove-Item Env:R40_TEST_ACTIONS -ErrorAction SilentlyContinue; Remove-Item Env:R40_ORIGIN -ErrorAction SilentlyContinue
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git fetch origin codex/r2-v39-visual-audit
git checkout --detach origin/codex/r2-v40-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端），否则停下
git rev-parse origin/codex/r2-v40-publish        # 必须同上
git merge-base --is-ancestor f7a436c7d95da3b2665695efeec13e559d1435e0 HEAD; echo $LASTEXITCODE      # 必须 0
git cat-file -t c88477c24e45d3e23b191005fe3a6c4a1ca82616                                           # 必须 commit
python tools/r2-v40/publish/test_publish.py      # 最后一行 {"passed": 57, "total": 57, "failed": []}；退出码 0
python $PT status --out $V
```
（本卡 PowerShell 变量：`$H $P $V $BD $PT $CS $CB $NL $S $T $ver $ch $o $x`，两两不同且不只差大小写。）
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`；已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、merge-base 退出码、`cat-file -t` 输出、test_publish 最后一行、status 最后一行。

## B. 六个 SDK 临时 worktree（只读用）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-r40ptr-080"; '1.0.1'="$S-r40ptr-101"; '1.0.2'="$S-r40ptr-102"; '1.0.3'="$S-r40ptr-103"; '1.0.3-detail'="$S-r40ptr-103d"; '1.0.4'="$S-r40ptr-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\r2-v40\publish\r40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\r2-v40\publish\plans40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\r2-v40\publish\afplans40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd $H
```
回报：六个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新内容与回滚内容（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P --expect-sha $CS --expect-bytes $CB
```
退出码必须 0，最后一行 `"next": "gate dev"`、`channels.dev.before` `d8dcc7d3324d`、`channels.af-dev.before` `3fbc3fa0bee7`、`channels.dev.plans` `flare-plans-r5`、`channels.af-dev.plans` `af-plans-r1`、`afPlans.sha256` `650c5621…`。
它核：`$P` 产物 = `$CS` / `$CB`、report = 「名单 39 个动作换媒体、新媒体 104 个、未改 261、换回 = r2-v39」、afPlans = 「沿用 af-plans-r1」、目录结构（verify_r2_v40 同一套）；线上 `pack/r2-v40/catalog.json`、`catalog/catalog.json` = `$P` 原字节；
104 个新媒体线上字节 / SHA 对；plans r5、口播清单 r4、AF 计划包可读且 SHA 对；线上 dev / af-plans/dev = 上表原字节、beta / stable 未动、af-plans/beta、stable 404。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 对象 1：共享 dev（`$ch = 'dev'`）
```powershell
$ch = 'dev'
```
1. `python $PT gate $ch --out $V` — `0`：做第 2 步；`4`：跳过第 2 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚。
2. 写 `pack/channels/dev.json`，内容原样用 `$V\channels\dev.json`（SHA 应 = gate 输出的 `sha256`）；写法 = 固定值「写入方式」（GET 取 ETag → If-Match PUT 一次）。回报 GET 状态与 ETag 原文、PUT 状态与返回原文。
3. `python $PT readback $ch --out $V` — `0` 继续；`1` 且是「仍是切换前（还没写或没生效）」：等 60 秒重跑，最多 3 次，仍 1 停下（不回滚）；其他 `1` 停下；`3` 按 R 节回滚。
4. SDK 线上预检（真实网络只读；依次跑，不要并行；目录预检要下载 104 个新媒体核字节，每版约 1–3 分钟）：
```powershell
foreach ($ver in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail','1.0.4') {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:R40_MODE='online'; $env:R40_CHANNEL='dev'; $env:R40_BASE_DIR=$BD
  Remove-Item Env:R40_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:R40_PLANS_DIR -ErrorAction SilentlyContinue; Remove-Item Env:R40_EXPECT_PACK -ErrorAction SilentlyContinue
  Remove-Item Env:R40_TRACK_FILE -ErrorAction SilentlyContinue; Remove-Item Env:R40_LOOP_FILE -ErrorAction SilentlyContinue; Remove-Item Env:R40_AF_MEDIA_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/r40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$V\preflight\dev-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$V\preflight\dev-plans-$ver.log"
  }
  Pop-Location
}
python $PT preflight dev --out $V --log "$V\preflight\dev-0.8.0.log" "$V\preflight\dev-1.0.1.log" "$V\preflight\dev-1.0.2.log" "$V\preflight\dev-1.0.3.log" "$V\preflight\dev-1.0.3-detail.log" "$V\preflight\dev-1.0.4.log" --plans-log "$V\preflight\dev-plans-1.0.2.log" "$V\preflight\dev-plans-1.0.3.log" "$V\preflight\dev-plans-1.0.3-detail.log" "$V\preflight\dev-plans-1.0.4.log"
```
   判定（脚本逐版核）：`R40_PREFLIGHT` 六版 = PUBLISH E 步同一套值（`changedCount` 39、`newMediaFiles` / `newMediaFilesOk` 104、`afUnchanged` true、`coverFrames` 三项、`parsedActions` 300 …），
   但 `mode` online、`channel` dev、`catalogSha256` = `$CS`、新媒体按 downloadUrl 真实下载；`PLANS40_PREFLIGHT` 四版同 PUBLISH E 步（`mode` online）；每个日志 `All tests passed`、`FLUTTER_EXIT 0`。
   `0`：对象 1 完成（`next` = `gate af-dev`）。`3`：**按 R 节回滚 dev，然后停**。

回报：gate、readback、preflight 三条最后一行；六行 `R40_PREFLIGHT` + 四行 `PLANS40_PREFLIGHT`（每个日志摘一行）。

## E. 对象 2：AF dev 指针（覆盖，`$ch = 'af-dev'`）
```powershell
$ch = 'af-dev'
```
1. `python $PT gate $ch --out $V` — 输出 `objectKey` 必须是 `pack/channels/af-plans/dev.json`、`mode` 含 `If-Match`。`0`：做第 2 步；`4`：跳过第 2 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 af-dev。
2. 覆盖 `pack/channels/af-plans/dev.json`，内容原样用 `$V\channels\af-dev.json`（SHA = gate 输出的 `sha256`）；写法 = GET 取 ETag → If-Match PUT 一次。回报 GET 状态与 ETag 原文、PUT 状态与返回原文。
3. `python $PT readback $ch --out $V`（同时核共享 dev 仍是新指针、beta / stable 未动、plans / AF 计划包对象 SHA 对）— 规则同 D 第 3 步。
4. AF 预检（SDK 1.0.4 一版，真实网络只读）：
```powershell
Push-Location "$($T['1.0.4'])\packages\ugk_trainer_runtime"
$env:R40_MODE='online'; $env:R40_CHANNEL='dev'; $env:R40_BASE_DIR=$BD
$o = flutter test test/afplans40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$V\preflight\af-dev-1.0.4.log"
Pop-Location
python $PT preflight af-dev --out $V --log "$V\preflight\af-dev-1.0.4.log"
```
   判定：`AFPLANS40_PREFLIGHT` = PUBLISH E 步同一套值（`mode` online、`channel` dev、`pointerUri` `https://media.uuugk.win/pack/channels/af-plans/dev.json`、`catalogSha256` = `$CS`、`trackFileOk` / `loopFileOk` true、`loopSegments` 6、
   `deformationFileOk` true、`deformationRefsOk` 29、`deformationTracksMatchCatalog` true）；`All tests passed`、`FLUTTER_EXIT 0`。
   `0`：完成（`next` = `report`）。`3`：**按 R 节回滚 af-dev（共享 dev 保持新指针），然后停**。

回报：gate、readback、preflight 三条最后一行；一行 `AFPLANS40_PREFLIGHT`。

## R. 回滚（只在 gate / readback / preflight 退出码 3 时做；只回滚当前这个对象）
- 回滚 dev：写 `pack/channels/dev.json` = `$V\rollback\dev.json`（GET 取 ETag → If-Match 一次），然后 `python $PT rollback-verify dev --out $V`（必须 0）。
- 回滚 af-dev：写 `pack/channels/af-plans/dev.json` = `$V\rollback\af-dev.json`（GET 取 ETag → If-Match 一次；**不删除**），然后 `python $PT rollback-verify af-dev --out $V`（必须 0，`stillOnNew` ["dev"]）。
- `1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。然后停下（临时 SDK worktree 保留），回报：「r2-v40 切 <对象> 预检/回读不过，已回滚」+ 失败那条最后一行 + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## G. 收尾与最终回报（E 第 4 步退出码 0 之后）
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：`dev` = r2-v40 + flare-plans-r5、`af-dev` = r2-v40 + af-plans-r1、都 done；`beta` / `stable` `untouched` true（r2-v32）。
- 清理六个临时 SDK worktree（先 `status --porcelain`，只允许 `analysis_options.yaml` 的 M 与本卡 dart 的 ??，多一处都停下回报、不删）：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
- `$P`、`$V` 全部保留；Pose-Hub 工作树保持在本卡提交不动。然后停下。

**最终回报格式**：
```
r2-v40 dev 已切 + AF dev 指针已切（或：<对象> 预检/回读不过，已回滚）；beta / stable 未动
dev              before d8dcc7d3…(r2-v39 / flare-plans-r5)  after <前 12 位>(r2-v40 / flare-plans-r5)  预检 目录×6 + plans×4
af-plans/dev     before 3fbc3fa0…(r2-v39 / af-plans-r1)     after <前 12 位>(r2-v40 / af-plans-r1)     预检 AF×1（1.0.4）
beta / stable    ed8e6443…(r2-v32 / plans r5) 未动；af-plans/beta、af-plans/stable 仍 404
回滚文件 F:\PoseHub-v3\work\r2-v40-pointer\rollback\{dev,af-dev}.json
```
+ report 最后一行 JSON 原文 + 六个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后从 0 / A 的变量段起（跳过 `git checkout` 和 test_publish），设好 `$S`、`$T`（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate dev` / `gate af-dev` | 从 D / E 第 1 步做 |
| `readback dev` / `readback af-dev` | 跳过门禁和写入，从 D / E 第 3 步做 |
| `preflight dev` / `preflight af-dev` | 只重跑 D / E 第 4 步 |
| `rollback dev` / `rollback af-dev` | 做 R 节 |
| `report` | 做 G 节然后停 |
| `停：…` | 停下回报 status 原文 |
