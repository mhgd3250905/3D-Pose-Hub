# 任务卡：r2-v29 **只切 stable**（r2-v25 → r2-v29；写一个对象 → 回读 → 五版 SDK 线上预检，不过就回滚 stable）；**dev、beta 不动**（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥 2026-11-27 00:06 主聊天「你有问题直接问mhgd」；hark-mhgd 00:08 在群里回「切」：stable 按 dev / beta 同流程切到 r2-v29（只 stable；tag、发版、商店仍先问）。
前提：PUBLISH-R2-V29、POINTER-R2-V29-DEV（2026-11-26 23:33 dev → r2-v29 `9ff19508…`）、POINTER-R2-V29-BETA（23:54 beta → r2-v29 `6a97a3f8…`）都已做完，五版线上预检全过。
结构照抄 POINTER-R2-V29-BETA（同目录，`a2b9e120`），只把渠道换成 stable，且**只切 stable**。注意 stable 是从 r2-v25 直接跳到 r2-v29（中间 r2-v26～r2-v28 stable 从未上过）。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v29 切 stable 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/fingers-out-r2-v29-pointer-stable`（从 `codex/fingers-out-r2-v29-pointer-beta` @ `a2b9e120` 开出，只改 `tools/fingers-out-r1/publish/`：新增 `pointer_r2v29_stable.py`、`test_pointer_r2v29_stable.py`、`POINTER-R2-V29-STABLE.md`、`live-before-stable/`（三个渠道切 stable 前的线上原字节）；`fingers_preflight_test.dart` 不改，线上模式用 `FPF_CHANNEL=stable`） |
| 新 pack | `r2-v29`：`pack/r2-v29/catalog.json` 6,193,373 B，SHA-256 `a35c13e2b22ad7251c75b4c0f8491615c8d396dbdc5ecaec30388db7af86cd9b`；`pack/r2-v29/catalog/catalog.json` 383,237 B，`4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb`（= `$P`；295 个动作 = r2-v28 的 293 + `h-tabletop-fingers-out`、`t-reverse-plank-hold-fingers-out`） |
| 切换前线上原字节（写死，= `live-before-stable/<渠道>-pointer.json`，2026-11-27 00:1x hark-sk 只读核过） | stable → r2-v25：551 B，SHA `7f45d8d39de1a076ae4cfc05735ab90bcb7eb8ac33850d83e396b203e0d157ab`；dev → r2-v29：551 B，`9ff195081a5fcdd2ba4fe5652c76c7820ebc5587ee862b335ecda7eb7bd8479b`；beta → r2-v29：551 B，`6a97a3f897551c32254ad6006d4c6396cc378488b1f5a9fa95bf0db46453b68c` |
| 新 stable 指针 | stable 线上原文 dict 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键（published_at = C 步 prepare 时刻）；`schema` 1、`min_sdk` 0.8.0、`plans`（flare-plans-r2，min_sdk 1.0.2）原样；约 551 B。SHA 在 C 步算出写进 `$V\state.json` |
| 写入方式 | 与 r2-v29 切 dev 的 D2（2026-11-26 23:33，HTTP 200）**相同的方式**：先只读 GET `pack/channels/stable.json` 取 ETag（R2 返回弱 ETag `W/"…"` 属正常，**非空即可**，不要求强 ETag），再带 `If-Match` 用该 ETag PUT **一次**；文件字节原样，Content-Type `application/json`。412 或任何失败**不重试**，停下回报；GET 无 ETag 就停下不写 |
| SDK 预检（= PUBLISH-R2-V29 E 步五版） | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；临时锁 1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`（`codex/detail-cue-lines`） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v29`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\fingers-out-r2-v29-pointer-stable` |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\stable.json`（要写的新指针，**只有 stable 这一个**）、`rollback\stable.json`（stable 当前线上 r2-v25 原文，回滚 = 把它原样写回 stable）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **本卡只写 `pack/channels/stable.json`**，只在 D2 写；回滚时也只写 stable（内容 = `$V\rollback\stable.json`）。**不写 `dev.json`、不写 `beta.json`**（工具也不接受 dev / beta 参数，`$V` 里也没有它们的新指针）。
- 顺序固定：prepare → gate → 写 stable → 回读 → 五版预检 → report → 停。
- 不渲染、不上传其他对象、不删除 / 覆盖任何已有对象；`$P` 只读，不要重跑 PUBLISH-R2-V29 的任何一步。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不提审、不改仓库代码。整机同时只跑这一个任务；有人派别的渲染 / 上传，回复「r2-v29 切 stable 占用中」。

## 退出码（`pointer_r2v29_stable.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 用法不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚 stable** | 按 R 节回滚 stable，然后停 |
| 4 | gate：stable 已经是新指针（续跑） | 跳过写入，直接回读 |

## 0. Git 基线检查（开工前）
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git rev-parse origin/codex/fingers-out-r2-v29-pointer-stable    # 必须 = 派卡消息里的 40 位提交，否则停下回报
```
回报：`git rev-parse` 那一行原文。

## A. 准备
```powershell
cd $H
git checkout --detach origin/codex/fingers-out-r2-v29-pointer-stable
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位（本地 = 远端）
git merge-base --is-ancestor 61cf8ba6631d3dd587f46d0b329602170cfde9d5 HEAD; echo $LASTEXITCODE    # 必须 0（PUBLISH-R2-V29 提交）
$P  = "F:\PoseHub-v3\app-pack\r2-v29"
$V  = "F:\PoseHub-v3\work\fingers-out-r2-v29-pointer-stable"
$B  = "$H\tools\fingers-out-r1\publish\base-r2-v28"
$PT = "tools/fingers-out-r1/publish/pointer_r2v29_stable.py"
python tools/fingers-out-r1/publish/test_pointer_r2v29_stable.py --pack-dir $P     # 最后一行 {"passed": 68, "total": 68, "failed": []}；退出码 0（只用本机临时目录，不联网、不写线上）
python $PT status --out $V
```
- `$P\report.json`、`$P\catalog.json`、`$P\catalog\catalog.json` 都必须存在；缺了就停下回报。
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`。已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。
- python 不叫 `python` 时用与 PUBLISH-R2-V29 相同的 python 路径。

回报：`git log --oneline -1` 原文、merge-base 退出码、test_pointer 最后一行、status 最后一行。

## B. 五个 SDK 临时 worktree（只读用）
在 ugk-3d-pose-sdk 仓库（与 PUBLISH-R2-V29 E 步同一个仓库；那次 E 步结束时五个临时 worktree 已删，这里重新 add）：
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"                  # 换成实际路径
cd $S
git fetch origin --tags
git fetch origin codex/detail-cue-lines           # 分支已删就改跑：git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
git cat-file -t e43d38323f35d9b3b70d741a922a711e9ecba78e    # 必须输出 commit，否则停下回报
$T = [ordered]@{ '0.8.0'="$S-fptr-080"; '1.0.1'="$S-fptr-101"; '1.0.2'="$S-fptr-102"; '1.0.3'="$S-fptr-103"; '1.0.3-detail'="$S-fptr-103d" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
foreach ($s in $T.Keys) {
  Copy-Item "$H\tools\fingers-out-r1\publish\fingers_preflight_test.dart" "$($T[$s])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd $H
```
（worktree 已存在且在对的提交上就跳过 add，但仍要重新 Copy-Item 本卡这版 dart。）五个 `flutter pub get` 都必须成功。

回报：五个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新指针与回滚原文（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P
```
退出码必须 0，最后一行 `"next": "gate stable"`、`watch` = `{"dev": "r2-v29", "beta": "r2-v29"}`、`catalog` = `a35c13e2…` / 6193373。它核对：
`$P\catalog.json`、`$P\catalog\catalog.json`、`$P\report.json` = 上表写死值；线上 `pack/r2-v29/catalog.json` 与 `catalog/catalog.json` = `$P` 原字节，
目录结构（verify_r2_v29 同一套：295 个、前 293 个与 r2-v28 逐字节相同、新 2 个都是 r2-v29 新键）通过；线上 stable / dev / beta 仍是上表原字节。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 切 stable
1. `python $PT gate stable --out $V` — `0`：做第 2 步；`4`：跳过第 2 步直接第 3 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 stable。
2. 写一个对象：`pack/channels/stable.json`，内容原样用 `$V\channels\stable.json`（字节不改，`application/json`；SHA 应 = gate 输出的 `sha256`）。**只写这一个。** 写法见固定值「写入方式」（GET 取 ETag，弱 ETag 可用，If-Match PUT 一次；412/失败不重试，停下回报）。回报：GET 的 HTTP 状态与 ETag 原文、PUT 的 HTTP 状态与返回 JSON 原文。
3. `python $PT readback stable --out $V`
   - `0`：继续。`1` 且 problems 是「线上 stable 仍是 r2-v25 原文（还没写或没生效）」：等 60 秒原命令再跑，最多 3 次；仍 1 就停下回报（不回滚）。其他 `1`：停下回报。`3`：按 R 节回滚 stable。
   - readback 同时核 dev 仍 r2-v29 原字节（`9ff19508…`）、beta 仍 r2-v29 原字节（`6a97a3f8…`）、按新指针读 r2-v29 目录 SHA 正确；不对退出 3 → 回滚 stable 后停。
4. 五版 SDK 线上预检（读 stable 渠道，真实网络，只读；五版依次跑，不要并行）：
```powershell
New-Item -ItemType Directory -Force "$V\preflight" | Out-Null
foreach ($s in '0.8.0','1.0.1','1.0.2','1.0.3','1.0.3-detail') {
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"
  $env:FPF_MODE='online'; $env:FPF_CHANNEL='stable'; $env:FPF_BASE_DIR=$B
  Remove-Item Env:FPF_PACK_DIR -ErrorAction SilentlyContinue; Remove-Item Env:FPF_EXPECT_PACK -ErrorAction SilentlyContinue; Remove-Item Env:FPF_EXPECT_SENTENCES -ErrorAction SilentlyContinue
  $o = flutter test test/fingers_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\stable-$s.log"
  Pop-Location
}
python $PT preflight stable --out $V --log "$V\preflight\stable-0.8.0.log" "$V\preflight\stable-1.0.1.log" "$V\preflight\stable-1.0.2.log" "$V\preflight\stable-1.0.3.log" "$V\preflight\stable-1.0.3-detail.log"
```
   判定（脚本逐版核，任一项不符即退出 3）：`FINGERS_PREFLIGHT` 行 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3（临时锁也报 1.0.3）、`mode` online、`channel` stable、
   `outcome` updated、`localPack` r2-v28（预检注入 base-r2-v28 为本地当前版，与 E 步本地预检同一基准）、`pack` r2-v29、`catalogSha256` `a35c13e2…`、`catalogBytes` 6193373、
   `actions` 295、`missingNew` []、`untouchedFieldDiff` 0、`newMediaFiles` 6、`badMediaFiles` 0、`voiceGuideActions` 295、`noVoiceGuide` []、`guideSentences` 608、
   `newGuideSentences` 5、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`problems` []，日志有 `All tests passed`、`FLUTTER_EXIT 0`。
   （线上 1.0.2 / 1.0.3 / 临时锁会真实拉 plans，应为 `plans.updated`；`events`、`unrouted` 不判定。flutter 会把 `FINGERS_PREFLIGHT` 行打两遍，属正常。）
   - `0`：stable 完成，进 F。`3`：**按 R 节回滚 stable，然后停**。

回报：gate、readback、preflight 三条最后一行 JSON；五行 `FINGERS_PREFLIGHT`（原样，每个日志摘一行）。

## R. 回滚 stable（只在 gate / readback / preflight 退出码 3 时做）
1. 写一个对象：`pack/channels/stable.json`，内容原样用 `$V\rollback\stable.json`（r2-v25 原字节，SHA `7f45d8d3…`）。**只写 stable。**
2. `python $PT rollback-verify stable --out $V` — 必须 `0`。`1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。
3. 停下（五个临时 SDK worktree 保留，等指示），回报：「r2-v29 切 stable 预检/回读不过，已回滚 stable」+ 失败那条最后一行 JSON + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## F. 收尾与最终回报（D 步 preflight 退出码 0 之后）
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：stable = r2-v29 新指针并通过预检；dev 仍 r2-v29 原字节、beta 仍 r2-v29 原字节（`unchanged` 都 true）。status `next` 应为 `report`，`live` = stable `r2-v29(新)`、dev `r2-v29 原文`、beta `r2-v29 原文`。
- 然后清理五个临时 SDK worktree（同 PUBLISH-R2-V29 E 步规则）：每个先看改动，只允许下面两处，多一处都停下回报、不删：
```powershell
foreach ($s in $T.Keys) { "== $s"; git -C $T[$s] status --porcelain }
#   允许出现的只有：
#    M <…>analysis_options.yaml                                          （flutter 工具链改的）
#   ?? packages/ugk_trainer_runtime/test/fingers_preflight_test.dart     （本卡复制进去的测试文件）
#   （pubspec.lock 若出现 M 也停下回报）
cd $S
foreach ($s in $T.Keys) { git worktree remove --force $T[$s] }    # 核对通过后才 --force；只删这五个临时 SDK worktree
git worktree prune
git worktree list                                # 回报：不再有 -fptr-* 五个
cd $H
```
- `$P`、`$V` 全部保留；Pose-Hub 工作树保持在本卡提交不动。然后停下（dev、beta 已是 r2-v29，不要再写）。

**最终回报格式**：
```
r2-v29 切 stable 完成，dev / beta 未动（或：stable 预检/回读不过，已回滚 stable）
stable before 7f45d8d3…(r2-v25)  after <前 12 位>(r2-v29)  预检 ×5 = <updated/r2-v29/stable 或失败项>  回滚文件 F:\PoseHub-v3\work\fingers-out-r2-v29-pointer-stable\rollback\stable.json
dev    9ff19508…(r2-v29) 未动
beta   6a97a3f8…(r2-v29) 未动
```
+ report 最后一行 JSON 原文 + 五个 worktree 的 `status --porcelain` 原文 + `git worktree list` 原文。

## 续跑规则（速查）
中断后重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 test_pointer；`git rev-parse HEAD` 仍应是同一提交），设好 `$P $V $B $PT`，B 的 `$S`、`$T` 也重设（worktree 已在就不再 add），然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate stable` | 从 D 第 1 步做 |
| `readback stable` | 跳过门禁和写入，从 D 第 3 步做 |
| `preflight stable` | 只重跑 D 第 4 步 |
| `rollback stable` | 做 R 节 |
| `report` | 做 F 节 |
| `停：…` | 停下回报 status 原文（包括「dev / beta 被动过」「stable 已回滚」「线上 stable 是未知内容」） |

## 附：脚本与文件（本分支 `tools/fingers-out-r1/publish/`）
| 文件 | 作用 |
|---|---|
| `pointer_r2v29_stable.py` | 本卡：prepare（只读核对 + 生成 `$V`）/ gate / readback / preflight / rollback-verify / status / report；不写任何线上对象；只接受 stable |
| `test_pointer_r2v29_stable.py` | 沙箱自测：本地假「线上」跑全流程、顺序门禁、dev/beta 被动、写错字节、预检 11 种不过 → 回滚（68 项） |
| `fingers_preflight_test.dart` | SDK 预检：`FPF_MODE=local`（PUBLISH E 步）/ `online`（本卡 D4） |
| `base-r2-v28/` | r2-v28 目录（预检本地基准，`FPF_BASE_DIR`） |
| `live-before-stable/` | 切 stable 前三个渠道线上原字节（stable r2-v25、dev r2-v29、beta r2-v29；SHA 写死在 pointer_r2v29_stable.py） |
