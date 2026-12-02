# 任务卡：r2-v26 切 dev → beta（每切一个渠道：回读 + 四版 SDK 线上预检，不过就回滚该渠道）；**stable 本卡不切**（Windows 本机渲染机器人照抄）

依据：开哥 2026-11-25 23:11「你帮我负责统筹 后续的动作入库 posehub sdk更新 flareapp接入」、23:12「真机我睡觉断开了 你先按这个条件推进 明天一早我再真机测试」。
hark-sk 决定：今晚只切 dev、beta；stable 等开哥早上真机测完，由 hark-sk 另发一条消息再切（同一个工具，接着本卡的 `$V` 续跑）。
前提：PUBLISH-WARMUP-R1 已做完（I 步回报 2026-11-25 23:26：92 个对象已上传，online 113 项全过，三个指针仍 r2-v25）。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v26 切指针 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/flare-warmup-r1-publish`（本卡提交在 `0433b07e` 之后，只改 `tools/flare-warmup-r1/publish/`：新增 `pointer_warmup.py`、`POINTER-WARMUP-R1.md`，`warmup_preflight_test.dart` 加线上模式 `WPF_MODE=online WPF_CHANNEL=<渠道>`，本地模式不变） |
| 新 pack | `r2-v26`：catalog SHA-256 `3573a28517947dd8f6def415412edd72cfcf32bf5b611e8f67ee0537884bf023`，6,057,265 B（= `$P\report.json`） |
| 切换前原字节（写死，= `base-r2-v25/<渠道>-pointer.json`） | dev → r2-v25：551 B，SHA `d10c0432c4a84d362f0abbaa7a6030ef05822cb2ce6be6f74ae8c11cdb073641`；beta、stable → r2-v25：各 551 B，SHA `7f45d8d39de1a076ae4cfc05735ab90bcb7eb8ac33850d83e396b203e0d157ab` |
| 新指针 | 该渠道线上原文 dict 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键（published_at = C 步 prepare 时刻，三渠道同一个）；`schema`、`min_sdk` 0.8.0、`plans`（flare-plans-r2，min_sdk 1.0.2）原样。新指针 SHA 在 C 步算出写进 `$V\state.json` |
| 写入方式 | 与 r2-v25 切 dev / beta / stable **相同的方式**：一次一个对象，文件字节原样，Content-Type `application/json` |
| SDK 预检 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`（与 PUBLISH-WARMUP-R1 G 步相同） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v26`（**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\flare-warmup-r2-v26-pointer` |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\{dev,beta,stable}.json`（要写的新指针）、`rollback\{dev,beta,stable}.json`（r2-v25 原文，回滚 = 把它原样写回该渠道）、`state.json`（续跑依据）、`preflight\*.log`。

## 红线
- **本卡只写 `pack/channels/dev.json` 和 `pack/channels/beta.json`**，只在 D2 / E2 写；回滚时只写出问题的那个渠道（内容 = `$V\rollback\<渠道>.json`）。**不写 stable.json**（stable 本卡不切；`$V\channels\stable.json` 只是生成好备用）。
- 顺序固定：dev → 回读 → 四版预检 → beta → 回读 → 四版预检 → 停。dev 没过预检不碰 beta（gate 会拒绝，退出码 2）。
- 不渲染、不上传其他对象、不删除 / 覆盖任何已有对象；`$P` 只读，不要重跑 PUBLISH-WARMUP-R1 的任何一步。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不改仓库代码。整机同时只跑这一个任务。

## 退出码（`pointer_warmup.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过 | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚该渠道** | 按 R 节回滚这个渠道，然后停 |
| 4 | gate：该渠道已经是新指针（续跑） | 跳过写入，直接回读 |

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/flare-warmup-r1-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git merge-base --is-ancestor 0433b07efcfdb96851e0f5005cf7a28077363fee HEAD; echo $LASTEXITCODE    # 必须 0
$P = "F:\PoseHub-v3\app-pack\r2-v26"
$V = "F:\PoseHub-v3\work\flare-warmup-r2-v26-pointer"
$B = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\flare-warmup-r1\publish\base-r2-v25"
$PT = "tools/flare-warmup-r1/publish/pointer_warmup.py"
python $PT status --out $V
```
- `$P\report.json`、`$P\catalog.json`、`$P\catalog\catalog.json` 都必须存在；缺了就停下回报。
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`。已经 `"prepared": true`（续跑）：跳过 B、C，按「续跑规则」走。

回报：`git log --oneline -1` 原文、merge-base 退出码、status 最后一行。

## B. 四个 SDK 临时 worktree（只读用）
在 ugk-3d-pose-sdk 仓库（与 PUBLISH-WARMUP-R1 G 步同一个仓库；那张卡 I 步已删了四个临时 worktree）：
```powershell
cd <ugk-3d-pose-sdk 仓库目录>
git fetch origin --tags
$T = @{ '0.8.0'='<仓库目录>-wuptr-080'; '1.0.1'='<仓库目录>-wuptr-101'; '1.0.2'='<仓库目录>-wuptr-102'; '1.0.3'='<仓库目录>-wuptr-103' }
git worktree add --detach $T['0.8.0'] 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1'] 85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2'] e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3'] 5570c93b1fd1573f59a18611ae2ffee3b482e860
foreach ($s in '0.8.0','1.0.1','1.0.2','1.0.3') {
  Copy-Item "$B\..\warmup_preflight_test.dart" "$($T[$s])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
```
（`<仓库目录>` 换成实际路径；worktree 已存在且在对的提交上就跳过 add，但仍要重新 Copy-Item 本卡这版 dart。）四个 `flutter pub get` 都必须成功。

回报：四个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新指针与回滚原文（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P
```
退出码必须 0。它核对：线上 `pack/r2-v26/catalog.json` 与 `catalog/catalog.json` = `$P` 原字节，目录结构（verify_warmup_media 同一套）通过；线上 dev / beta / stable 仍是上表 r2-v25 原字节。
- 退出码 1：停下原样回报 `problems`，不写任何文件。退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON。

## D. 切 dev
1. `python $PT gate dev --out $V` — `0`：做第 2 步；`4`：跳过第 2 步直接第 3 步；`1` / `2`：停下回报，**不写**；`3`：按 R 节回滚 dev。
2. 写一个对象：`pack/channels/dev.json`，内容原样用 `$V\channels\dev.json`（字节不改，`application/json`）。**只写这一个。**
3. `python $PT readback dev --out $V`
   - `0`：继续。`1` 且 problems 是「仍是 r2-v25 原文（还没写或没生效）」：等 60 秒原命令再跑，最多 3 次；仍 1 就停下回报（不回滚）。其他 `1`：停下回报。`3`：按 R 节回滚 dev。
4. 四版 SDK 线上预检（读 dev 渠道，只读；四版依次跑，不要并行）：
```powershell
New-Item -ItemType Directory -Force "$V\preflight" | Out-Null
$CH = 'dev'
foreach ($s in '0.8.0','1.0.1','1.0.2','1.0.3') {
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"
  $env:WPF_MODE='online'; $env:WPF_CHANNEL=$CH; $env:WPF_BASE_DIR=$B; Remove-Item Env:WPF_PACK_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/warmup_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\$CH-$s.log"
  Pop-Location
}
python $PT preflight $CH --out $V --log "$V\preflight\$CH-0.8.0.log" "$V\preflight\$CH-1.0.1.log" "$V\preflight\$CH-1.0.2.log" "$V\preflight\$CH-1.0.3.log"
```
   判定（脚本逐版核）：`WARMUP_PREFLIGHT` 行 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3、`mode` online、`channel` = 该渠道、`outcome` updated、`localPack` r2-v25、`pack` r2-v26、`actions` 290、
   `untouchedFieldDiff` 0、`otherFieldDiff` 0、`changedMediaFiles` 3、`newMediaFiles` 15、`badMediaFiles` 0、`missingClips` 0、`textMismatch` 0、`guideSentences` 586、`newGuideSentences` 10、`problems` []、`catalogSha256` = 新目录，
   日志有 `All tests passed`、`FLUTTER_EXIT 0`。（线上 1.0.2 / 1.0.3 会顺带拉 plans，`events` 不判定。）
   - `0`：dev 完成，进 E。`3`：**按 R 节回滚 dev，然后停**（不切 beta）。

回报：gate、readback、preflight 三条最后一行 JSON；四行 `WARMUP_PREFLIGHT`（原样，从四个日志里摘）。

## E. 切 beta（D 步 preflight 退出码 0 之后）
与 D 完全相同，只把 `dev` 全部换成 `beta`（gate beta → 写 `pack/channels/beta.json` ← `$V\channels\beta.json` → readback beta → `$CH = 'beta'` 四版预检 → preflight beta）。
- readback 另核 dev 仍是新指针、stable 仍是 r2-v25 原文；不对退出 3 → 回滚 beta 后停。
- preflight `3` → **只回滚 beta**（dev 已通过，保持 r2-v26 不动），然后停。

回报：同 D。

## R. 回滚某个渠道（只在 gate / readback / preflight 退出码 3 时做）
1. 写一个对象：`pack/channels/<渠道>.json`，内容原样用 `$V\rollback\<渠道>.json`（r2-v25 原字节）。**只写出问题的那个渠道。**
2. `python $PT rollback-verify <渠道> --out $V` — 必须 `0`。`1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。
3. 停下，回报：「r2-v26 切 <渠道> 预检/回读不过，已回滚 <渠道>」+ 失败那条最后一行 JSON + rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。

## F. 收尾与最终回报（E 步 preflight 退出码 0 之后）
```powershell
python $PT report --out $V --channels dev,beta
python $PT status --out $V
```
- report 必须退出码 0、`"ok": true`：dev、beta = r2-v26 新指针并通过预检，stable 仍是 r2-v25 原字节。status `next` 应为 `gate stable`。
- **四个临时 SDK worktree 保留**（stable 续跑还要用）；`$P`、`$V` 全部保留。然后停下，不切 stable。

**最终回报格式**：
```
r2-v26 切 dev/beta 完成，stable 未动（或：停在 <渠道>，已回滚）
dev    before d10c0432…(r2-v25)  after <前 12 位>(r2-v26)  预检 ×4 = <updated/r2-v26/dev 或失败项>  回滚文件 F:\PoseHub-v3\work\flare-warmup-r2-v26-pointer\rollback\dev.json
beta   before 7f45d8d3…(r2-v25)  after <前 12 位>(r2-v26)  预检 ×4 = <同上>  回滚文件 F:\PoseHub-v3\work\flare-warmup-r2-v26-pointer\rollback\beta.json
stable 7f45d8d3…(r2-v25) 未动
```
+ report 最后一行 JSON 原文。

## 续跑规则（速查）
中断后重新打开 PowerShell，从 A 的 `cd` 起（跳过 `git checkout`，`git log -1` 仍应是同一提交），设好变量，然后 `python $PT status --out $V`：
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate dev` / `gate beta` | 从该渠道第 1 步做 |
| `gate stable` | **本卡到此为止**，做 F 后停 |
| `readback <渠道>` | 跳过门禁和写入，从该渠道第 3 步做 |
| `preflight <渠道>` | 只重跑该渠道第 4 步 |
| `rollback <渠道>` | 做 R 节 |
| `停：…` | 停下回报 status 原文 |
