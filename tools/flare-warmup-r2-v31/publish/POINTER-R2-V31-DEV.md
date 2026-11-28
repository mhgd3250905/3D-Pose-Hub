# 任务卡：r2-v31 + flare-plans-r5 **只切 dev**（写一个对象 → 回读 → 六版目录预检 + 四版 plans 预检，不过就只回滚 dev 并停下；beta / stable 不动）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-28 22:52 主聊天同意热身 r4 发新包、**只切 dev**。beta / stable 以后另派卡（沿用本卡的 `$V`），本卡不碰。
前提：`PUBLISH-R2-V31.md`（同目录）已做完，H 步回报了 `catalog.sha256` / `catalog.bytes` / `plans.sha256` / `plans.bytes`，十个本地预检全过，线上 online / channels 核对通过；hark-sk 看过回报后派本卡。
结构照抄 r2-v30 的 `POINTER-R2-V30.md`（`codex/airflare-r2-v30-publish` 16b148a3），只做第一个渠道；新指针多换 `plans` 里 4 个键。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v31 切 dev 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/flare-warmup-r2-v31-publish`（与 PUBLISH-R2-V31 同一提交，派卡消息给 40 位） |
| 新 pack | `r2-v31`：`pack/r2-v31/catalog.json` 字节数 / SHA = PUBLISH-R2-V31 H 步回报值（派卡消息里写成 `$CS` / `$CB`）；300 个动作 = r2-v30 的 296 + 4 个热身 r4（配语音 + voiceGuide） |
| 新 plans | `flare-plans-r5`：`pack/r2-v1/plans/flare-plans-r5/flare-plans.json` 字节数 / SHA = H 步回报值（派卡消息里写成 `$PS` / `$PB`）；`min_catalog_pack` r2-v31；口播清单 `flare-plan-voice-r4`（`pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json`，185 条 = r3 原样 181 + 4 个新项口播；字节数 / SHA = H 步回报值，脚本从 `$P\report.json` 的 `planVoice.manifest` 读，不用另传） |
| 切换前线上原字节（写死，= `live-before/<渠道>-pointer.json`，2026-11-28 22:5x hark-sk 只读核过） | dev / beta / stable 同字节：r2-v30 + plans flare-plans-r4，`de2e266a7cc379d72c6a844e905a111d30d98cffa475ba0f0a2df09911565402`（551 B） |
| 新 dev 指针 | dev 线上原文 dict 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键，和 `plans` 里 `version / url / bytes / sha256` 4 个键；`schema` 1、`min_sdk` 0.8.0、`plans.min_sdk` 1.0.2 原样；约 551 B |
| 写入方式 | 与 r2-v30 切 dev 相同：先只读 GET `pack/channels/dev.json` 取 ETag（R2 弱 ETag `W/"…"` 属正常，**非空即可**），再带 `If-Match` 用该 ETag PUT **一次**；字节原样，Content-Type `application/json`。412 或任何失败**不重试**，停下回报；GET 无 ETag 就停下不写 |
| SDK 预检 | 目录六版 0.8.0 `036b5fcd…`；1.0.1 `85b57fda…`；1.0.2 `e23f3ba0…`；1.0.3 `5570c93b…`；1.0.3-detail `e43d3832…`；1.0.4 `bc1055e8…`（全 40 位见 PUBLISH-R2-V31 E 步）；plans 四版 = 1.0.2 起 |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v31`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\warmup-r2-v31-pointer`（beta / stable 以后的卡沿用，**保留**） |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{dev,beta,stable}.json`（要写的新指针；本卡只用 dev）、`rollback\{dev,beta,stable}.json`（各渠道切换前原文，回滚 = 原样写回该渠道）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **只写 `pack/channels/dev.json`**（切换一次；回滚时再写一次原文）。`beta.json`、`stable.json` 一个字节都不写；工具也会拒绝 dev 没 done 就 gate beta。dev 完成后 **停下**，不要继续 beta。
- 不渲染、不上传其他对象、不删除 / 覆盖任何已有对象；`$P` 只读，不要重跑 PUBLISH-R2-V31 的任何一步；**不删除 `F:\PoseHub-v3\runs\` 下任何东西**。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。**整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v31 切 dev 占用中」。

## 退出码（`pointer_r2v31.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚 dev** | 按 R 节回滚 dev，然后停 |
| 4 | gate：dev 已经是新指针（续跑） | 跳过写入，直接回读 |

## 0 / A. Git 基线 + 准备
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/flare-warmup-r2-v31-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端），否则停下
$P  = "F:\PoseHub-v3\app-pack\r2-v31"
$V  = "F:\PoseHub-v3\work\warmup-r2-v31-pointer"
$B  = "$H\tools\flare-warmup-r2-v31\publish\base-r2-v30"
$PT = "tools/flare-warmup-r2-v31/publish/pointer_r2v31.py"
$CS = "<派卡消息里的 r2-v31 catalog sha256，64 位>"
$CB = <派卡消息里的 r2-v31 catalog 字节数>
$PS = "<派卡消息里的 flare-plans-r5 sha256，64 位>"
$PB = <派卡消息里的 flare-plans-r5 字节数>
python tools/flare-warmup-r2-v31/publish/test_publish.py     # 最后一行 {"passed": 102, "total": 102, "failed": []}；退出码 0（本机临时目录，不联网、不写线上）
python $PT status --out $V
```
（本卡 PowerShell 变量：`$H $P $V $B $PT $CS $CB $PS $PB $S $T $ver $ch $o $x`，两两不同且不只差大小写。）
- `$P\report.json`、`$P\catalog.json`、`$P\catalog\catalog.json`、`$P\plans\flare-plans-r5\flare-plans.json` 都必须存在；缺了就停下回报。
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`。已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、test_publish 最后一行、status 最后一行。

## B. 六个 SDK 临时 worktree（只读用）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
git cat-file -t e43d38323f35d9b3b70d741a922a711e9ecba78e    # 必须输出 commit
$T = [ordered]@{ '0.8.0'="$S-w31ptr-080"; '1.0.1'="$S-w31ptr-101"; '1.0.2'="$S-w31ptr-102"; '1.0.3'="$S-w31ptr-103"; '1.0.3-detail'="$S-w31ptr-103d"; '1.0.4'="$S-w31ptr-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\flare-warmup-r2-v31\publish\warmup31_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\flare-warmup-r2-v31\publish\plans31_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd $H
```
（worktree 已存在且在对的提交上就跳过 add，但仍要重新 Copy-Item 本卡这版 dart。）六个 `flutter pub get` 都必须成功。

回报：六个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新指针与回滚原文（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P --expect-sha $CS --expect-bytes $CB --expect-plans-sha $PS --expect-plans-bytes $PB
```
退出码必须 0，最后一行 `"next": "gate dev"`。它核对：`$P\catalog.json` / `report.json` = `$CS` / `$CB`；`$P` plans 文件 / `report.json` = `$PS` / `$PB`（flare-plans-r5、min_catalog_pack r2-v31、口播清单 r4）；
`$P\catalog\catalog.json` = 目录里 semanticCatalog 的 SHA；目录结构（verify_r2_v31 同一套：300 个、前 296 个与 r2-v30 逐字节相同、新 4 个训练说明完整、语音 ready 14 段 + voiceGuide、都是 r2-v31 新键）；
plans 的 `voice_manifest` = flare-plan-voice-r4（= `$P\report.json` planVoice.manifest）；
线上 `pack/r2-v31/catalog.json`、`catalog/catalog.json`、plans r5 = `$P` 原字节，口播清单 r4 可读且 SHA 对；线上 dev / beta / stable 仍是上表原字节。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 切 dev（`$ch` 只取 `dev`）
```powershell
$ch = 'dev'
```
1. `python $PT gate $ch --out $V` — `0`：做第 2 步；`4`：跳过第 2 步直接第 3 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 dev。
2. 写一个对象：`pack/channels/dev.json`，内容原样用 `$V\channels\dev.json`（字节不改，`application/json`；SHA 应 = gate 输出的 `sha256`）。**只写这一个。** 写法见固定值「写入方式」。
   回报：GET 的 HTTP 状态与 ETag 原文、PUT 的 HTTP 状态与返回原文。
3. `python $PT readback $ch --out $V`
   - `0`：继续。`1` 且 problems 是「线上 dev 仍是切换前原文（还没写或没生效）」：等 60 秒原命令再跑，最多 3 次；仍 1 就停下回报（不回滚）。其他 `1`：停下回报。`3`：按 R 节回滚 dev。
   - readback 同时核：beta / stable 仍是切换前原字节、按新指针读 r2-v31 目录与 flare-plans-r5、flare-plan-voice-r4 manifest 的 SHA 正确；不对退出 3 → 回滚 dev 后停。
4. SDK 线上预检（读 dev 渠道，真实网络，只读；依次跑，不要并行）：
```powershell
foreach ($ver in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail','1.0.4') {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:W31_MODE='online'; $env:W31_CHANNEL=$ch; $env:W31_BASE_DIR=$B
  Remove-Item Env:W31_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:W31_EXPECT_PACK -ErrorAction SilentlyContinue; Remove-Item Env:W31_EXPECT_PLANS -ErrorAction SilentlyContinue
  $o = flutter test test/warmup31_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\$ch-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans31_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\$ch-plans-$ver.log"
  }
  Pop-Location
}
python $PT preflight $ch --out $V --log "$V\preflight\$ch-0.8.0.log" "$V\preflight\$ch-1.0.1.log" "$V\preflight\$ch-1.0.2.log" "$V\preflight\$ch-1.0.3.log" "$V\preflight\$ch-1.0.3-detail.log" "$V\preflight\$ch-1.0.4.log" --plans-log "$V\preflight\$ch-plans-1.0.2.log" "$V\preflight\$ch-plans-1.0.3.log" "$V\preflight\$ch-plans-1.0.3-detail.log" "$V\preflight\$ch-plans-1.0.4.log"
```
   判定（脚本逐版核，任一项不符即退出 3）：
   - `WARMUP31_PREFLIGHT`（六版）：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` online、`channel` dev、`outcome` updated、`localPack` r2-v30、`pack` r2-v31、
     `catalogSha256` = `$CS`、`catalogBytes` = `$CB`、`semanticSha256` = PUBLISH 报告值、`actions` 300、`untouchedFieldDiff` 0、`newMediaFiles` 12、`semanticComplete` 299、`pending` ["breaking-airflare"]、
     `voiceGuideActions` 299、`noVoiceGuide` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences` + 8、`newGuideSentences` 8、`newVoiceFiles` 56、`newVoiceReady` true、
     `missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasNew` true、`problems` []；
   - `PLANS31_PREFLIGHT`（四版）：`outcome` updated、`events` 含 `plans.updated`、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` = `$PS`、`minCatalogPack` r2-v31、`warmupItems` 25、
     `sections` {"stretch":18,"activation":7}、`activation` = 第 15/16/17 项 + 4 个新动作、`unknownDrills` []、`voiceFiles` 185、
     `newVoiceClips` = 4 条（`<drill>:supplemental.general-warmup-r3.<drill>`，按 画弧摆腿 / 宽分腿平板 / 分腿趴姿 / 单腿臀桥）、`newVoiceMissing` []、`r2v30Snapshot` null、`problems` []；
   - 每个日志都有 `All tests passed`、`FLUTTER_EXIT 0`。（flutter 会把结果行打两遍，属正常。）
   - `0`：dev 完成（`next` 会是 `gate beta` —— **本卡不做**），进 G。`3`：**按 R 节回滚 dev，然后停**。

回报：gate、readback、preflight 三条最后一行 JSON；六行 `WARMUP31_PREFLIGHT` + 四行 `PLANS31_PREFLIGHT`（每个日志摘一行，原样）。

## R. 回滚 dev（只在 gate / readback / preflight 退出码 3 时做）
1. 写一个对象：`pack/channels/dev.json`，内容原样用 `$V\rollback\dev.json`（dev 切换前 r2-v30 + plans r4 原字节）。**只写 dev。**
2. `python $PT rollback-verify dev --out $V` — 必须 `0`（`stillOnNew` 应为 []）。`1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。
3. 停下（六个临时 SDK worktree 保留，等指示），回报：「r2-v31 切 dev 预检/回读不过，已回滚 dev」+ 失败那条最后一行 JSON + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## G. 收尾与最终回报（D 第 4 步退出码 0 之后）
```powershell
python $PT report --out $V --upto dev
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`、`switched` ["dev"]、`untouched` ["beta","stable"]：dev = r2-v31 + flare-plans-r5 新指针、阶段 done、预检通过；beta / stable 仍是切换前原字节（r2-v30 + flare-plans-r4）。
  status `live` 应为 dev `r2-v31(新)`、beta / stable `r2-v30 原文`，`next` `gate beta`（**不做**）。
- 清理六个临时 SDK worktree（同 PUBLISH-R2-V31 E 步规则：先 `status --porcelain`，只允许 `analysis_options.yaml` 的 M 与本卡两个 dart 的 ??，多一处都停下回报、不删）：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
- `$P`、`$V` 全部保留（beta / stable 的卡要用 `$V\state.json` 与 `$V\channels\`、`$V\rollback\`）；Pose-Hub 工作树保持在本卡提交不动。然后停下。

**最终回报格式**：
```
r2-v31 dev 已切（或：dev 预检/回读不过，已回滚 dev）；beta / stable 未动
dev    before de2e266a…(r2-v30 / plans r4)  after <前 12 位>(r2-v31 / flare-plans-r5)  预检 目录×6 + plans×4 = <updated/r2-v31/dev 或失败项>
beta   de2e266a…(r2-v30 / plans r4) 未动
stable de2e266a…(r2-v30 / plans r4) 未动
回滚文件 F:\PoseHub-v3\work\warmup-r2-v31-pointer\rollback\dev.json
```
+ report 最后一行 JSON 原文 + 六个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 test_publish；`git rev-parse HEAD` 仍应是同一提交），设好 `$P $V $B $PT $CS $CB $PS $PB`，B 的 `$S`、`$T` 也重设（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate dev` | 从 D 第 1 步做 |
| `readback dev` | 跳过门禁和写入，从 D 第 3 步做 |
| `preflight dev` | 只重跑 D 第 4 步 |
| `rollback dev` | 做 R 节 |
| `gate beta` | dev 已完成：做 G 节然后停（**不切 beta**） |
| `停：…` | 停下回报 status 原文（含「已回滚」「线上 … 是未知内容」） |
