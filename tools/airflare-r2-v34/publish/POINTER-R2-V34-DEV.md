# 任务卡：r2-v34 **只切 dev**：共享 `pack/channels/dev.json` → r2-v34，再新建 AF 渠道 `pack/channels/af-plans/dev.json`（每个对象写一次 → 回读 → SDK 预检，不过就只回滚这个对象并停下；beta / stable 不动）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-29 16:00 / 16:18（开哥 15:26 把 AF 统筹交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权，开哥本人 2026-11-27 23:42）—— 本批 **只切 dev**。
前提：`PUBLISH-R2-V34.md`（同目录）已做完，H 步回报了 `catalog.sha256` / `catalog.bytes`，十一个本地预检全过，线上 online / channels 核对通过；hark-sk 看过回报后派本卡。
结构照抄 `POINTER-R2-V33-DEV.md`，多一个对象：AirFlare-App 读自己的渠道指针 `https://media.uuugk.win/pack/channels/af-plans/<渠道>.json`（`posehub_catalog_updates.dart` `_afChannelBase`；
现在 404 → App 退回共享指针并丢掉 plans，所以 AF 计划拿不到）。本卡新建 `af-plans/dev.json` = 新共享 dev 指针原样、只把 `plans` 换成 AF 计划包描述（键与共享指针完全相同，没有新键，旧 SDK 不受影响；
Flare / Hip 读的共享指针 plans 仍是 flare-plans-r5）。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v34 切 dev 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/airflare-r2-v34-publish`（与 PUBLISH-R2-V34 同一提交，派卡消息给 40 位） |
| 新 pack | `r2-v34`：`pack/r2-v34/catalog.json` 字节数 / SHA = PUBLISH-R2-V34 H 步回报值（派卡消息写成 `$CS` / `$CB`） |
| 对象 1：`pack/channels/dev.json` | 切换前（写死，= `live-before/dev-pointer.json`，2026-11-29 16:02 读）：r2-v33 + flare-plans-r5，`96391b177fd946073d25071780aa719d72813dd52393068a31af3f63ba3e091e`。新内容 = 原文只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键，`plans`（flare-plans-r5，min_sdk 1.0.2）原样 |
| 对象 2：`pack/channels/af-plans/dev.json` | 切换前 **404**。新内容 = 对象 1 的新内容原样，只把 `plans` 换成 `{"version": "af-plans-r1", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json", "bytes": 111351, "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "min_sdk": "1.0.2"}`（键顺序同 Flare 描述） |
| 不动 | `pack/channels/beta.json`、`stable.json`（r2-v32 + flare-plans-r5，`ed8e6443…`）；`pack/channels/af-plans/beta.json`、`stable.json`（404，保持 404）。脚本每步都核 |
| 写入方式 | 对象 1：先只读 GET 取 ETag（R2 弱 ETag `W/"…"` 正常，**非空即可**），再带 `If-Match` PUT **一次**。对象 2（新建）：带 `If-None-Match: *` PUT **一次**（已存在会 412）。都是字节原样、Content-Type `application/json`；412 或任何失败**不重试**，停下回报 |
| SDK 预检 | 对象 1：目录六版（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4，40 位见 PUBLISH-R2-V34 E 步）+ Flare plans 四版（1.0.2 起）；对象 2：1.0.4（bc1055e8 = AirFlare-App 锁的 SDK）一版 `afplans34_preflight_test.dart` |
| 回滚 | 对象 1：写回 `$V\rollback\dev.json`（切换前原文）。对象 2：**不删除**（红线），写回 `$V\rollback\af-dev.json` = 切换前共享 dev 原文去掉 `plans` 键（AirFlare-App 对 404 的处理就是「读共享指针、丢掉 plans」，效果与切换前相同） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v34`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\airflare-r2-v34-pointer`（**保留**） |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{dev,af-dev}.json`（要写的新内容）、`rollback\{dev,af-dev}.json`（回滚内容）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **只写 `pack/channels/dev.json` 与 `pack/channels/af-plans/dev.json` 各一次**（回滚时各再写一次回滚内容）。`beta.json`、`stable.json`、`af-plans/beta.json`、`af-plans/stable.json` 一个字节都不写；不删除任何对象。
- 顺序固定：对象 1 预检通过（done）后才能 gate 对象 2；工具会拒绝。两个都完成后 **停下**，不要继续 beta。
- 不渲染、不上传其他对象；`$P` 只读，不要重跑 PUBLISH-R2-V34 的任何一步；**不删除 `F:\PoseHub-v3\runs\` 下任何东西**。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。**整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v34 切 dev 占用中」。

## 退出码（`pointer_r2v34.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚当前这个对象** | 按 R 节回滚，然后停 |
| 4 | gate：该对象已经是新内容（续跑） | 跳过写入，直接回读 |

## 0 / A. Git 基线 + 准备
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v34-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端），否则停下
$P  = "F:\PoseHub-v3\app-pack\r2-v34"
$V  = "F:\PoseHub-v3\work\airflare-r2-v34-pointer"
$BD = "$H\tools\airflare-r2-v34\publish\base-r2-v33"
$PT = "tools/airflare-r2-v34/publish/pointer_r2v34.py"
$CS = "<派卡消息里的 r2-v34 catalog sha256，64 位>"
$CB = <派卡消息里的 r2-v34 catalog 字节数>
python tools/airflare-r2-v34/publish/test_publish.py     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0
python $PT status --out $V
```
（本卡 PowerShell 变量：`$H $P $V $BD $PT $CS $CB $S $T $ver $ch $o $x`，两两不同且不只差大小写。）
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`；已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、test_publish 最后一行、status 最后一行。

## B. 六个 SDK 临时 worktree（只读用）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af34ptr-080"; '1.0.1'="$S-af34ptr-101"; '1.0.2'="$S-af34ptr-102"; '1.0.3'="$S-af34ptr-103"; '1.0.3-detail'="$S-af34ptr-103d"; '1.0.4'="$S-af34ptr-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v34\publish\af34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v34\publish\plans34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\airflare-r2-v34\publish\afplans34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd $H
```
回报：六个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新内容与回滚内容（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P --expect-sha $CS --expect-bytes $CB
```
退出码必须 0，最后一行 `"next": "gate dev"`、`channels.af-dev.before` `"404"`、`afPlans.sha256` `650c5621…`。它核：`$P` 产物 = `$CS` / `$CB`、report 的 afPlans = 仓库 af-plans、目录结构（verify_r2_v34 同一套）；
线上 `pack/r2-v34/catalog.json`、`catalog/catalog.json` = `$P` 原字节；plans r5、口播清单 r4、r2-v33 r9f 轨道、AF 计划包对象可读且 SHA 对；线上 dev = 上表原字节、af-plans/dev 404、beta / stable 未动。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 对象 1：共享 dev（`$ch = 'dev'`）
```powershell
$ch = 'dev'
```
1. `python $PT gate $ch --out $V` — `0`：做第 2 步；`4`：跳过第 2 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚。
2. 写 `pack/channels/dev.json`，内容原样用 `$V\channels\dev.json`（SHA 应 = gate 输出的 `sha256`）；写法 = 固定值「写入方式」对象 1（GET 取 ETag → If-Match PUT 一次）。回报 GET 状态与 ETag 原文、PUT 状态与返回原文。
3. `python $PT readback $ch --out $V` — `0` 继续；`1` 且是「仍是切换前（还没写或没生效）」：等 60 秒重跑，最多 3 次，仍 1 停下（不回滚）；其他 `1` 停下；`3` 按 R 节回滚。
4. SDK 线上预检（真实网络只读；依次跑，不要并行）：
```powershell
foreach ($ver in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail','1.0.4') {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:AF34_MODE='online'; $env:AF34_CHANNEL='dev'; $env:AF34_BASE_DIR=$BD
  Remove-Item Env:AF34_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:AF34_PLANS_DIR -ErrorAction SilentlyContinue; Remove-Item Env:AF34_EXPECT_PACK -ErrorAction SilentlyContinue; Remove-Item Env:AF34_TRACK_FILE -ErrorAction SilentlyContinue
  $o = flutter test test/af34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\dev-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\dev-plans-$ver.log"
  }
  Pop-Location
}
python $PT preflight dev --out $V --log "$V\preflight\dev-0.8.0.log" "$V\preflight\dev-1.0.1.log" "$V\preflight\dev-1.0.2.log" "$V\preflight\dev-1.0.3.log" "$V\preflight\dev-1.0.3-detail.log" "$V\preflight\dev-1.0.4.log" --plans-log "$V\preflight\dev-plans-1.0.2.log" "$V\preflight\dev-plans-1.0.3.log" "$V\preflight\dev-plans-1.0.3-detail.log" "$V\preflight\dev-plans-1.0.4.log"
```
   判定（脚本逐版核）：`AF34_PREFLIGHT` 六版 = PUBLISH E 步同一套值，但 `mode` online、`channel` dev、`catalogSha256` = `$CS`、轨道 / 封面文件按 downloadUrl 真实下载；
   `PLANS34_PREFLIGHT` 四版同 PUBLISH E 步（`mode` online）；每个日志 `All tests passed`、`FLUTTER_EXIT 0`。`0`：对象 1 完成（`next` = `gate af-dev`）。`3`：**按 R 节回滚 dev，然后停**。

回报：gate、readback、preflight 三条最后一行；六行 `AF34_PREFLIGHT` + 四行 `PLANS34_PREFLIGHT`（每个日志摘一行）。

## E. 对象 2：AF dev 指针（新建，`$ch = 'af-dev'`）
```powershell
$ch = 'af-dev'
```
1. `python $PT gate $ch --out $V` — 输出 `objectKey` 必须是 `pack/channels/af-plans/dev.json`、`mode` 含 `If-None-Match`。`0`：做第 2 步；`4`：跳过第 2 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 af-dev。
2. 新建 `pack/channels/af-plans/dev.json`，内容原样用 `$V\channels\af-dev.json`（SHA = gate 输出的 `sha256`）；写法 = `If-None-Match: *` PUT 一次。回报 PUT 状态与返回原文。
3. `python $PT readback $ch --out $V`（同时核共享 dev 仍是新指针、beta / stable 未动、AF 计划包对象 SHA 对）— 规则同 D 第 3 步。
4. AF 预检（SDK 1.0.4 一版，真实网络只读）：
```powershell
Push-Location "$($T['1.0.4'])\packages\ugk_trainer_runtime"
$env:AF34_MODE='online'; $env:AF34_CHANNEL='dev'; $env:AF34_BASE_DIR=$BD
$o = flutter test test/afplans34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\af-dev-1.0.4.log"
Pop-Location
python $PT preflight af-dev --out $V --log "$V\preflight\af-dev-1.0.4.log"
```
   判定：`AFPLANS34_PREFLIGHT` = PUBLISH E 步同一套值（`mode` online、`channel` dev、`pointerUri` `https://media.uuugk.win/pack/channels/af-plans/dev.json`、`catalogSha256` = `$CS`）；`All tests passed`、`FLUTTER_EXIT 0`。
   `0`：完成（`next` = `report`）。`3`：**按 R 节回滚 af-dev（共享 dev 保持新指针），然后停**。

回报：gate、readback、preflight 三条最后一行；一行 `AFPLANS34_PREFLIGHT`。

## R. 回滚（只在 gate / readback / preflight 退出码 3 时做；只回滚当前这个对象）
- 回滚 dev：写 `pack/channels/dev.json` = `$V\rollback\dev.json`（If-Match 一次），然后 `python $PT rollback-verify dev --out $V`（必须 0）。
- 回滚 af-dev：写 `pack/channels/af-plans/dev.json` = `$V\rollback\af-dev.json`（覆盖：GET 取 ETag → If-Match 一次；**不删除**），然后 `python $PT rollback-verify af-dev --out $V`（必须 0，`stillOnNew` ["dev"]）。
- `1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。然后停下（临时 SDK worktree 保留），回报：「r2-v34 切 <对象> 预检/回读不过，已回滚」+ 失败那条最后一行 + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## G. 收尾与最终回报（E 第 4 步退出码 0 之后）
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：`dev` = r2-v34 + flare-plans-r5、`af-dev` = r2-v34 + af-plans-r1、都 done；`beta` / `stable` `untouched` true（r2-v32）。
- 清理六个临时 SDK worktree（先 `status --porcelain`，只允许 `analysis_options.yaml` 的 M 与本卡 dart 的 ??，多一处都停下回报、不删）：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
- `$P`、`$V` 全部保留；Pose-Hub 工作树保持在本卡提交不动。然后停下。

**最终回报格式**：
```
r2-v34 dev 已切 + AF dev 指针已建（或：<对象> 预检/回读不过，已回滚）；beta / stable 未动
dev              before 96391b17…(r2-v33 / flare-plans-r5)  after <前 12 位>(r2-v34 / flare-plans-r5)  预检 目录×6 + plans×4
af-plans/dev     before 404                                 after <前 12 位>(r2-v34 / af-plans-r1)     预检 AF×1（1.0.4）
beta / stable    ed8e6443…(r2-v32 / plans r5) 未动；af-plans/beta、af-plans/stable 仍 404
回滚文件 F:\PoseHub-v3\work\airflare-r2-v34-pointer\rollback\{dev,af-dev}.json
```
+ report 最后一行 JSON 原文 + 六个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后从 A 的 `cd $H` 起（跳过 `git checkout` 和 test_publish），设好 `$P $V $BD $PT $CS $CB`、`$S`、`$T`（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate dev` / `gate af-dev` | 从 D / E 第 1 步做 |
| `readback dev` / `readback af-dev` | 跳过门禁和写入，从 D / E 第 3 步做 |
| `preflight dev` / `preflight af-dev` | 只重跑 D / E 第 4 步 |
| `rollback dev` / `rollback af-dev` | 做 R 节 |
| `report` | 做 G 节然后停 |
| `停：…` | 停下回报 status 原文 |
