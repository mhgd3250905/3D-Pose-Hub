# 任务卡：r2-v40 共用 pack **切 beta → stable**：`pack/channels/beta.json` → r2-v40，预检通过后 `pack/channels/stable.json` → r2-v40（每个对象写一次 → 回读 → 六版 SDK 线上预检，不过就只回滚这个对象并停下；dev、af-plans/dev 不动，af-plans/beta、af-plans/stable 保持 404）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-30 22:59 主聊天「确认！」：共用 `pack/channels/beta.json` 与 `stable.json` 切到 r2-v40，**先 beta，预检通过再 stable**；`af-plans/beta`、`af-plans/stable` 保持 404 不建；dev、af-plans/dev 不动。合并、tag 仍先问。
前提：`POINTER-R2-V40-DEV.md`（同目录）已做完：dev 与 af-plans/dev 已是 r2-v40，六版目录 + 四版 plans + AF 预检全过。
结构照抄 `POINTER-R2-V40-DEV.md` 与 `tools/fingers-out-r1/publish/POINTER-R2-V29-BETA.md` / `-STABLE.md`，工具 `pointer_r2v40_bs.py`（同目录）。
新 beta / stable 指针 = **线上 dev 指针原样，只把 `published_at` 换成 C 步 prepare 时刻**（指针里没有 channel 字段）；等价于 beta 原文只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键。
beta 和 stable 写**同一份字节**（C 步生成一次）。目录 = 线上 `pack/r2-v40/catalog.json`（与 dev 指针所指同一份，**不重新打包、不上传**），`plans` 原样 flare-plans-r5。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v40 切 beta/stable 第 X 步」+ 该步要求回报的内容（原样，不加评价）。**只回报，不评价。**
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。同一个问题第二次出现（哪怕按本卡允许的等待重跑之后）：立即停下回报，不再试。**
**本卡所有命令在同一个 PowerShell 窗口里依次跑**（变量都在 0 / A 步设好；中途换了窗口就先把「变量」那一段原样再跑一遍）。PowerShell 里不用反引号转义写换行，换行一律用 `$NL`。

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/r2-v40-publish`（派卡消息给 40 位；须含 `9d1349f759b3b38bc7cdec4c13263f6b79149d2f`） |
| 目录（不动，只读核） | `pack/r2-v40/catalog.json` 6,331,805 B，`46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172`；`pack/r2-v40/catalog/catalog.json` 389,838 B，`562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a`；300 个动作，previousPack r2-v39 |
| plans（不动） | flare-plans-r5：`pack/r2-v1/plans/flare-plans-r5/flare-plans.json` 40,530 B，`319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e`，min_sdk 1.0.2 |
| breaking-airflare（不动，工具核） | 目录里 AF 原始 JSON = r2-v39 基线；motionTrack 主轨道 r9g（687,330 B，`2d2a4011…`）、循环 r9g-loop（262,903 B，`31441f4b…`）、形变包 af-dev-r6-r2（9,718 B，`dce72057…`）描述 = 写死值，3 个对象线上字节 / SHA 对 |
| 对象 1：`pack/channels/beta.json` | 切换前（写死，= `live-before-bs/beta-pointer.json`，2026-11-30 23:0x CST 读）：r2-v32 + flare-plans-r5，551 B，`ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd` |
| 对象 2：`pack/channels/stable.json` | 切换前（写死，= `live-before-bs/stable-pointer.json`）：与 beta 相同，551 B，`ed8e6443…` |
| 新内容（两个对象同一份） | = 线上 dev 指针（`313b0a1e…`）只换 `published_at`（C 步 prepare 时刻，ISO +08:00）；551 B；SHA 在 C 步算出写进 `$V\state.json`，gate 输出 `sha256` |
| 不动（脚本每步都核） | `pack/channels/dev.json`（r2-v40 + flare-plans-r5，551 B，`313b0a1e66b9f2a3c956dd5c16142e27fadbdae43af3ff94abedd104937e702b`）；`pack/channels/af-plans/dev.json`（r2-v40 + af-plans-r1，543 B，`c6fd815e8732e2380497d2f610188ffc61a85f86d4e294df8d91c8e0b4b783de`）；`pack/channels/af-plans/beta.json`、`af-plans/stable.json`（404，保持 404，**不建**） |
| 写入方式 | 与 POINTER-R2-V40-DEV 的 D2 / E2 相同：先只读 GET 取 ETag（R2 弱 ETag `W/"…"` 正常，**非空即可**），再带 `If-Match` PUT **一次**；字节原样、Content-Type `application/json`；412 或任何失败**不重试**，停下回报；GET 无 ETag 就停下不写 |
| SDK 预检（每个对象） | 目录六版 `r40_preflight_test.dart`（0.8.0 `036b5fcd…` / 1.0.1 `85b57fda…` / 1.0.2 `e23f3ba0…` / 1.0.3 `5570c93b…` / 1.0.3-detail `e43d3832…` / 1.0.4 `bc1055e8…`）+ Flare plans 四版（1.0.2 起）`plans40_preflight_test.dart`；`R40_MODE=online`、`R40_CHANNEL=beta` / `stable`；dart 文件不改 |
| 回滚 | beta：写回 `$V\rollback\beta.json`；stable：写回 `$V\rollback\stable.json`（都 = `ed8e6443…` r2-v32 原文；If-Match 覆盖一次；**不删除**）。stable 失败只回滚 stable，beta 保持 r2-v40 |
| 目录 | `$V` = `F:\PoseHub-v3\work\r2-v40-bs`（本卡新目录，**保留**）；`$P` = `F:\PoseHub-v3\app-pack\r2-v40`（**只读**，只给 A 步自测当夹具） |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{beta,stable}.json`（要写的新内容，两份字节相同）、`rollback\{beta,stable}.json`（回滚内容）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **只写 `pack/channels/beta.json` 与 `pack/channels/stable.json` 各一次**（回滚时各再写一次回滚内容）。`dev.json`、`af-plans/dev.json` 一个字节都不写；`af-plans/beta.json`、`af-plans/stable.json` **不新建**；不删除任何对象。
- 顺序固定：beta 预检通过（done）后才能 gate stable；工具会拒绝。stable 完成后 **停下**。
- 不渲染、不上传任何其他对象；`$P` 只读，不要重跑 PUBLISH-R2-V40 的任何一步；R2 只追加、永不删除。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。**整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v40 切 beta/stable 占用中」。

## 退出码（`pointer_r2v40_bs.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚当前这个对象** | 按 R 节回滚，然后停 |
| 4 | gate：该对象已经是新内容（续跑） | 跳过写入，直接回读 |

## 0 / A. Git 基线 + 变量 + 自测
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; $OutputEncoding = [System.Text.Encoding]::UTF8
$H  = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$P  = "F:\PoseHub-v3\app-pack\r2-v40"
$V  = "F:\PoseHub-v3\work\r2-v40-bs"
$BD = "$H\tools\r2-v40\publish\base-r2-v39"
$PT = "tools/r2-v40/publish/pointer_r2v40_bs.py"
$NL = [Environment]::NewLine
Remove-Item Env:R40_TEST -ErrorAction SilentlyContinue; Remove-Item Env:R40_TEST_ACTIONS -ErrorAction SilentlyContinue; Remove-Item Env:R40_ORIGIN -ErrorAction SilentlyContinue
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/r2-v40-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端），否则停下
git rev-parse origin/codex/r2-v40-publish        # 必须同上
git merge-base --is-ancestor 9d1349f759b3b38bc7cdec4c13263f6b79149d2f HEAD; echo $LASTEXITCODE      # 必须 0
python tools/r2-v40/publish/test_pointer_r2v40_bs.py --pack-dir $P      # 最后一行 {"passed": 67, "total": 67, "failed": []}；退出码 0（只用本机临时目录，不联网、不写线上）
python $PT status --out $V
```
（本卡 PowerShell 变量：`$H $P $V $BD $PT $NL $S $T $ver $ch $o $x`，两两不同且不只差大小写。）
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`；已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、`git rev-parse HEAD`、merge-base 退出码、自测最后一行、status 最后一行。

## B. 六个 SDK 临时 worktree（只读用）
```powershell
$S = "E:\AII-3D\3D-Pose-SDK"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-r40bs-080"; '1.0.1'="$S-r40bs-101"; '1.0.2'="$S-r40bs-102"; '1.0.3'="$S-r40bs-103"; '1.0.3-detail'="$S-r40bs-103d"; '1.0.4'="$S-r40bs-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\r2-v40\publish\r40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\r2-v40\publish\plans40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
foreach ($ver in $T.Keys) { "$ver $(git -C $T[$ver] rev-parse HEAD)" }
cd $H
```
（worktree 已存在且在对的提交上就跳过 add，但仍要重新 Copy-Item。）六个 `flutter pub get` 都必须成功。只建 `E:\AII-3D\3D-Pose-SDK-r40bs-*` 这六个。

回报：六行 `<版本> <40 位>`。

## C. 前置检查 + 生成新内容与回滚内容（只读线上，不写线上）
```powershell
python $PT prepare --out $V
```
退出码必须 0，最后一行 `"next": "gate beta"`、`channels.beta.before` / `channels.stable.before` 都是 `ed8e64437859`、`newPointer.bytes` 551、`newPointer.diffVsLiveDev` `["published_at"]`、`newPointer.plans` `flare-plans-r5`。
它核：线上 beta / stable / dev / af-plans/dev = 上表原字节；af-plans/beta、stable 404；线上 `pack/r2-v40/catalog.json`、`catalog/catalog.json` = 上表字节 / SHA；breaking-airflare 描述符与 3 个对象；plans r5、口播清单 r4 可读且 SHA 对；新指针 = dev 只差 published_at、= beta 只差 5 键。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 对象 1：beta（`$ch = 'beta'`）
```powershell
$ch = 'beta'
```
1. `python $PT gate $ch --out $V` — 输出 `objectKey` 必须是 `pack/channels/beta.json`、`mode` 含 `If-Match`。`0`：做第 2 步；`4`：跳过第 2 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚。
2. 写 `pack/channels/beta.json`，内容原样用 `$V\channels\beta.json`（SHA 应 = gate 输出的 `sha256`）；写法 = 固定值「写入方式」（GET 取 ETag → If-Match PUT 一次）。回报 GET 状态与 ETag 原文、PUT 状态与返回原文。
3. `python $PT readback $ch --out $V` — `0` 继续；`1` 且是「仍是切换前（还没写或没生效）」：等 60 秒重跑，最多 3 次，仍 1 停下（不回滚）；其他 `1` 停下；`3` 按 R 节回滚。
4. SDK 线上预检（真实网络只读；依次跑，不要并行；目录预检要下载 104 个新媒体核字节，每版约 1–3 分钟）：
```powershell
foreach ($ver in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail','1.0.4') {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:R40_MODE='online'; $env:R40_CHANNEL=$ch; $env:R40_BASE_DIR=$BD
  Remove-Item Env:R40_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:R40_PLANS_DIR -ErrorAction SilentlyContinue; Remove-Item Env:R40_EXPECT_PACK -ErrorAction SilentlyContinue
  Remove-Item Env:R40_TRACK_FILE -ErrorAction SilentlyContinue; Remove-Item Env:R40_LOOP_FILE -ErrorAction SilentlyContinue; Remove-Item Env:R40_AF_MEDIA_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/r40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$V\preflight\$ch-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$V\preflight\$ch-plans-$ver.log"
  }
  Pop-Location
}
python $PT preflight $ch --out $V --log "$V\preflight\$ch-0.8.0.log" "$V\preflight\$ch-1.0.1.log" "$V\preflight\$ch-1.0.2.log" "$V\preflight\$ch-1.0.3.log" "$V\preflight\$ch-1.0.3-detail.log" "$V\preflight\$ch-1.0.4.log" --plans-log "$V\preflight\$ch-plans-1.0.2.log" "$V\preflight\$ch-plans-1.0.3.log" "$V\preflight\$ch-plans-1.0.3-detail.log" "$V\preflight\$ch-plans-1.0.4.log"
```
   判定（脚本逐版核）：`R40_PREFLIGHT` 六版 = POINTER-R2-V40-DEV D 步同一套值（`changedCount` 39、`newMediaFiles` / `newMediaFilesOk` 104、`afUnchanged` true、`parsedActions` / `baseParsedActions` 300 / 300、`coverFrames` 三项、`problems` [] …），
   但 `channel` = `beta`、`catalogSha256` = `46f43086…`；`PLANS40_PREFLIGHT` 四版（`channel` beta、`plansVersion` flare-plans-r5、events 含 plans.updated）；每个日志 `All tests passed`、`FLUTTER_EXIT 0`。
   含 breaking-airflare（r9g 轨道 / 循环 / 形变描述符）的目录在六版 SDK 都由 `parsedActions` 300 + `afUnchanged` true + `problems` [] 证明解析无报错。
   `0`：beta 完成（`next` = `gate stable`）。`3`：**按 R 节回滚 beta，然后停**。

回报：gate、readback、preflight 三条最后一行；六行 `R40_PREFLIGHT` + 四行 `PLANS40_PREFLIGHT`（每个日志摘一行）。

## E. 对象 2：stable（`$ch = 'stable'`；只在 D 第 4 步退出码 0 之后）
```powershell
$ch = 'stable'
```
1–4 与 D 完全相同（命令原样再跑一遍，`$ch` 已是 `stable`，日志文件名自动变成 `stable-*.log`，`R40_CHANNEL` 自动变成 `stable`）：
gate 输出 `objectKey` 必须是 `pack/channels/stable.json`；写 `$V\channels\stable.json`（GET 取 ETag → If-Match PUT 一次）；readback；六版 + 四版预检；`python $PT preflight $ch …`。
   `0`：完成（`next` = `report`）。`3`：**按 R 节只回滚 stable（beta 保持 r2-v40），然后停**。

回报：同 D。

## R. 回滚（只在 gate / readback / preflight 退出码 3 时做；只回滚当前这个对象）
- 回滚 beta：写 `pack/channels/beta.json` = `$V\rollback\beta.json`（GET 取 ETag → If-Match 一次；**不删除**），然后 `python $PT rollback-verify beta --out $V`（必须 0，`stillOnNew` []）。
- 回滚 stable：写 `pack/channels/stable.json` = `$V\rollback\stable.json`（同上），然后 `python $PT rollback-verify stable --out $V`（必须 0，`stillOnNew` ["beta"]）。
- `1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。然后停下（临时 SDK worktree 保留），回报：「r2-v40 切 <对象> 预检/回读不过，已回滚」+ 失败那条最后一行 + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## G. 收尾与最终回报（E 第 4 步退出码 0 之后）
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：`beta` / `stable` = r2-v40 + flare-plans-r5、都 done、`sha256` = `after`；`dev` / `af-dev` `untouched` true；`afPlansBetaStable404` true。
- 清理六个临时 SDK worktree（先 `status --porcelain`，只允许 `analysis_options.yaml` 的 M 与本卡 dart 的 ??，多一处都停下回报、不删）：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
- 只删这六个 `E:\AII-3D\3D-Pose-SDK-r40bs-*`；`$P`、`$V` 全部保留；Pose-Hub 工作树保持在本卡提交不动。然后停下。

**最终回报格式**：
```
r2-v40 beta 已切 + stable 已切（或：<对象> 预检/回读不过，已回滚）；dev / af-plans/dev 未动；af-plans/beta、stable 仍 404
beta     before ed8e6443…(r2-v32 / flare-plans-r5)  after <前 12 位>(r2-v40 / flare-plans-r5)  预检 目录×6 + plans×4  <时间>
stable   before ed8e6443…(r2-v32 / flare-plans-r5)  after <前 12 位>(r2-v40 / flare-plans-r5)  预检 目录×6 + plans×4  <时间>
dev 313b0a1e…、af-plans/dev c6fd815e… 未动
回滚文件 F:\PoseHub-v3\work\r2-v40-bs\rollback\{beta,stable}.json
```
+ report 最后一行 JSON 原文 + 六个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后从 0 / A 的变量段起（跳过 `git checkout` 和自测），设好 `$S`、`$T`（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate beta` / `gate stable` | 设 `$ch`，从 D / E 第 1 步做 |
| `readback beta` / `readback stable` | 设 `$ch`，跳过门禁和写入，从第 3 步做 |
| `preflight beta` / `preflight stable` | 设 `$ch`，只重跑第 4 步 |
| `rollback beta` / `rollback stable` | 做 R 节 |
| `report` | 做 G 节然后停 |
| `停：…` | 停下回报 status 原文 |
