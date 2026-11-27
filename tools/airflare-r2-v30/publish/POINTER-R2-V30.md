# 任务卡：r2-v30（Air Flare）三渠道**依次**切指针：dev → beta → stable（每个渠道：写一个对象 → 回读 → 六版 SDK 线上预检，不过就只回滚这个渠道并停下）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-27 23:42 主聊天授权 Air Flare 发布，含 r2-v30 上传与 dev→beta→stable 切换（hark-mhgd 23:40 同内容转述）。
前提：`PUBLISH-R2-V30.md`（同目录）已做完，H 步回报了 `catalog.sha256` / `catalog.bytes`，六版本地预检全过，线上 online / channels 核对通过；hark-sk 看过 `qa/airflare-r2-v30` 总览后派本卡。
结构照抄 r2-v29 的 POINTER-R2-V29-DEV / BETA / STABLE 三张卡（`codex/fingers-out-r2-v29-pointer-stable` bc7d83c2），合成一张按顺序做，SDK 预检从五版加到六版（加 1.0.4 = Flare 当前所用）。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v30 切指针 第 X 步（渠道）」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/airflare-r2-v30-publish`（与 PUBLISH-R2-V30 同一提交，派卡消息给 40 位） |
| 新 pack | `r2-v30`：`pack/r2-v30/catalog.json` 字节数 / SHA = PUBLISH-R2-V30 H 步回报值（派卡消息里写成 `$CS` / `$CB`）；`pack/r2-v30/catalog/catalog.json` 383,237 B `4b363a72…`（= r2-v29 原样）；296 个动作 = r2-v29 的 295 + `breaking-airflare` |
| 切换前线上原字节（写死，= `live-before/<渠道>-pointer.json`，2026-11-27 23:4x hark-sk 只读核过） | dev → r2-v29 `56ba45dd1221748922ea3dfd95103699bc51d16505001d2f7e2b9a49689ee7f8`；beta → r2-v29 `9f29536b89f24a89b87c584978e27895c8d4fa922de035bba85261b24d10a3a8`；stable → r2-v29 `a72350af42c6466513cf4f7290f5de1fd30369d1ed9d7fedf6f0ce3d624a6d99`（都 551 B，plans flare-plans-r4） |
| 新指针 | 各渠道线上原文 dict 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键（published_at = C 步 prepare 时刻，三个渠道同一个值）；`schema` 1、`min_sdk` 0.8.0、`plans`（flare-plans-r4）原样；约 551 B |
| 写入方式 | 与 r2-v29 切 dev / beta / stable 相同：先只读 GET `pack/channels/<渠道>.json` 取 ETag（R2 弱 ETag `W/"…"` 属正常，**非空即可**），再带 `If-Match` 用该 ETag PUT **一次**；字节原样，Content-Type `application/json`。412 或任何失败**不重试**，停下回报；GET 无 ETag 就停下不写 |
| SDK 预检（六版） | 0.8.0 `036b5fcd…`；1.0.1 `85b57fda…`；1.0.2 `e23f3ba0…`；1.0.3 `5570c93b…`；1.0.3-detail `e43d3832…`；1.0.4 `bc1055e8…`（全 40 位见 PUBLISH-R2-V30 E 步） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v30`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\airflare-r2-v30-pointer` |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{dev,beta,stable}.json`（要写的新指针）、`rollback\{dev,beta,stable}.json`（各渠道切换前原文，回滚 = 把它原样写回该渠道）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- 顺序固定：prepare → **dev**（gate → 写 dev → readback → 六版预检）→ **beta**（同）→ **stable**（同）→ report → 停。工具会拒绝跳步（beta 要 dev 先 done，stable 要 beta 先 done）。
- 每次只写**当前这一个渠道**的 `pack/channels/<渠道>.json`；回滚也只写当前这个渠道（内容 = `$V\rollback\<渠道>.json`）。**回滚后整张卡停下**：已切完的前面渠道保持 r2-v30，不要自己回滚它们，等 hark-sk。
- 不渲染、不上传其他对象、不删除 / 覆盖任何已有对象；`$P` 只读，不要重跑 PUBLISH-R2-V30 的任何一步；**不删除 `F:\PoseHub-v3\runs\` 下任何东西**。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。**整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v30 切指针占用中」。

## 退出码（`pointer_r2v30.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚当前这个渠道** | 按 R 节回滚该渠道，然后停 |
| 4 | gate：该渠道已经是新指针（续跑） | 跳过写入，直接回读 |

## 0 / A. Git 基线 + 准备
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v30-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端），否则停下
$P  = "F:\PoseHub-v3\app-pack\r2-v30"
$V  = "F:\PoseHub-v3\work\airflare-r2-v30-pointer"
$B  = "$H\tools\airflare-r2-v30\publish\base-r2-v29"
$PT = "tools/airflare-r2-v30/publish/pointer_r2v30.py"
$CS = "<派卡消息里的 r2-v30 catalog sha256，64 位>"
$CB = <派卡消息里的 r2-v30 catalog 字节数>
python tools/airflare-r2-v30/publish/test_publish.py     # 最后一行 {"passed": 62, "total": 62, "failed": []}；退出码 0（本机临时目录，不联网、不写线上）
python $PT status --out $V
```
- `$P\report.json`、`$P\catalog.json`、`$P\catalog\catalog.json`、`$P\media\breaking-airflare\r2-v30\breaking-airflare.track.json` 都必须存在；缺了就停下回报。
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`。已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、test_publish 最后一行、status 最后一行。

## B. 六个 SDK 临时 worktree（只读用）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
git cat-file -t e43d38323f35d9b3b70d741a922a711e9ecba78e    # 必须输出 commit
$T = [ordered]@{ '0.8.0'="$S-afptr-080"; '1.0.1'="$S-afptr-101"; '1.0.2'="$S-afptr-102"; '1.0.3'="$S-afptr-103"; '1.0.3-detail'="$S-afptr-103d"; '1.0.4'="$S-afptr-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v30\publish\airflare_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd $H
```
（worktree 已存在且在对的提交上就跳过 add，但仍要重新 Copy-Item 本卡这版 dart。）六个 `flutter pub get` 都必须成功。

回报：六个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成三个新指针与回滚原文（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P --expect-sha $CS --expect-bytes $CB
```
退出码必须 0，最后一行 `"next": "gate dev"`。它核对：`$P\catalog.json` / `report.json` = `$CS` / `$CB`；`$P\catalog\catalog.json` = r2-v29 semantic 原字节；`$P` 轨道 = 定稿原字节；
目录结构（verify_r2_v30 同一套：296 个、前 295 个与 r2-v29 逐字节相同、新 1 个都是 r2-v30 新键）；线上 `pack/r2-v30/catalog.json`、`catalog/catalog.json`、轨道对象 = `$P` 原字节；线上 dev / beta / stable 仍是上表原字节。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D / E / F. 依次切 dev、beta、stable（三个渠道**同一套步骤**，`$ch` 依次取 `dev`、`beta`、`stable`；前一个渠道第 4 步退出码 0 之后才开始下一个）
1. `python $PT gate $ch --out $V` — `0`：做第 2 步；`4`：跳过第 2 步直接第 3 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 `$ch`。
2. 写一个对象：`pack/channels/$ch.json`，内容原样用 `$V\channels\$ch.json`（字节不改，`application/json`；SHA 应 = gate 输出的 `sha256`）。**只写这一个。** 写法见固定值「写入方式」。
   回报：GET 的 HTTP 状态与 ETag 原文、PUT 的 HTTP 状态与返回原文。
3. `python $PT readback $ch --out $V`
   - `0`：继续。`1` 且 problems 是「线上 $ch 仍是切换前原文（还没写或没生效）」：等 60 秒原命令再跑，最多 3 次；仍 1 就停下回报（不回滚）。其他 `1`：停下回报。`3`：按 R 节回滚 `$ch`。
   - readback 同时核：已切完的渠道仍是新指针原字节、还没切的渠道仍是切换前原字节、按新指针读 r2-v30 目录 SHA 正确；不对退出 3 → 回滚 `$ch` 后停。
4. 六版 SDK 线上预检（读 `$ch` 渠道，真实网络，只读；六版依次跑，不要并行）：
```powershell
foreach ($ver in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail','1.0.4') {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:AFP_MODE='online'; $env:AFP_CHANNEL=$ch; $env:AFP_BASE_DIR=$B
  Remove-Item Env:AFP_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:AFP_EXPECT_PACK -ErrorAction SilentlyContinue
  $o = flutter test test/airflare_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\$ch-$ver.log"
  Pop-Location
}
python $PT preflight $ch --out $V --log "$V\preflight\$ch-0.8.0.log" "$V\preflight\$ch-1.0.1.log" "$V\preflight\$ch-1.0.2.log" "$V\preflight\$ch-1.0.3.log" "$V\preflight\$ch-1.0.3-detail.log" "$V\preflight\$ch-1.0.4.log"
```
   判定（脚本逐版核，任一项不符即退出 3）：`AIRFLARE_PREFLIGHT` 行 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` online、`channel` = `$ch`、`outcome` updated、
   `localPack` r2-v29、`pack` r2-v30、`catalogSha256` = `$CS`、`catalogBytes` = `$CB`、`semanticSha256` `4b363a72…`、`actions` 296、`untouchedFieldDiff` 0、`newMediaFiles` 3、
   `semanticComplete` 295、`pending` / `noVoiceGuide` = ["breaking-airflare"]、`voiceGuideActions` 295、`guideSentences` = `baseGuideSentences`、`newGuideSentences` 0、`missingClips` 0、`textMismatch` 0、
   `aiCatalogProblems` 0、`aiHasNew` false、`track` = fileOk true / 621 帧 / 起步 5 / 循环角度 8（线上模式会真实下载轨道对象核 SHA）、`problems` []，日志有 `All tests passed`、`FLUTTER_EXIT 0`。
   （1.0.2 及以后会真实拉 plans；`events`、`unrouted` 不判定。flutter 会把 `AIRFLARE_PREFLIGHT` 行打两遍，属正常。）
   - `0`：该渠道完成，回报后进入下一个渠道（stable 完成后进 G）。`3`：**按 R 节回滚 `$ch`，然后停**。

每个渠道回报：gate、readback、preflight 三条最后一行 JSON；六行 `AIRFLARE_PREFLIGHT`（每个日志摘一行，原样）。

## R. 回滚当前渠道（只在 gate / readback / preflight 退出码 3 时做）
1. 写一个对象：`pack/channels/$ch.json`，内容原样用 `$V\rollback\$ch.json`（该渠道切换前 r2-v29 原字节）。**只写这一个渠道。**
2. `python $PT rollback-verify $ch --out $V` — 必须 `0`（`stillOnNew` 列出已切完、保持 r2-v30 的前面渠道）。`1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。
3. 停下（六个临时 SDK worktree 保留，等指示），回报：「r2-v30 切 $ch 预检/回读不过，已回滚 $ch」+ 失败那条最后一行 JSON + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## G. 收尾与最终回报（stable 第 4 步退出码 0 之后）
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：三个渠道都是 r2-v30 新指针、阶段 done、六版预检通过。status `next` 应为 `report`，`live` 三个都是 `r2-v30(新)`。
- 清理六个临时 SDK worktree（同 PUBLISH-R2-V30 E 步规则：先 `status --porcelain`，只允许 `analysis_options.yaml` 的 M 与 `airflare_preflight_test.dart` 的 ??，多一处都停下回报、不删）：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
- `$P`、`$V` 全部保留（回滚原文在 `$V\rollback\`）；Pose-Hub 工作树保持在本卡提交不动。然后停下。

**最终回报格式**：
```
r2-v30 三渠道已切（或：<渠道> 预检/回读不过，已回滚 <渠道>，前面渠道保持 r2-v30）
dev    before 56ba45dd…(r2-v29)  after <前 12 位>(r2-v30)  预检 ×6 = <updated/r2-v30/dev 或失败项>
beta   before 9f29536b…(r2-v29)  after <前 12 位>(r2-v30)  预检 ×6 = …
stable before a72350af…(r2-v29)  after <前 12 位>(r2-v30)  预检 ×6 = …
回滚文件 F:\PoseHub-v3\work\airflare-r2-v30-pointer\rollback\{dev,beta,stable}.json
```
+ report 最后一行 JSON 原文 + 六个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 test_publish；`git rev-parse HEAD` 仍应是同一提交），设好 `$P $V $B $PT $CS $CB`，B 的 `$S`、`$T` 也重设（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate <渠道>` | 该渠道从第 1 步做 |
| `readback <渠道>` | 跳过门禁和写入，从第 3 步做 |
| `preflight <渠道>` | 只重跑第 4 步 |
| `rollback <渠道>` | 做 R 节 |
| `report` | 做 G 节 |
| `停：…` | 停下回报 status 原文（含「已回滚」「线上 … 是未知内容」） |
