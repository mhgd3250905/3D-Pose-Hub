# 任务卡：r2-v25 切 beta → stable（每切一个渠道：回读 + 四版 SDK 线上预检，不过就回滚该渠道）（Windows 本机渲染机器人照抄）

依据：hark-sk 2026-11-24 17:50 派单「r2-v25 的 dev 切完并回读通过之后，依次切 beta、stable」。**本卡写成时没有任何执行批准**：切 beta / stable 要开哥批准后由 hark-sk 派卡。
本卡是独立的指针卡，接在 `PUBLISH-VFX-R1.md`（r2-v25 发布卡，只切 dev）**全部做完（K 步回报）之后**才开始；不改那张卡，也不改它用到的任何文件，只用本分支新增的
`tools/vision-fix-r1/publish/pointer_vfx.py`（门禁 / 回读 / 预检判定 / 回滚核对 / 续跑状态）、`test_pointer.py`（自测），预检复用原卡的 `vfx_preflight_test.dart`（不改，`VPF_CHANNEL` 指定渠道）。

**派卡前提（hark-sk 核对，渲染机不用管）**：开哥已批准切 beta / stable；PUBLISH-VFX-R1 已回报 K 步（dev = r2-v25，J3 channels 核对、J4 四版线上预检都通过）；派卡消息里写明 `codex/vision-fix-r1-publish` 的分支头提交号。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–F）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v25 切 beta/stable 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步退出码 / 结果与本卡写的不一样，就停下原样回报；只有本卡明写「回滚」的地方才回滚，其他情况不要自己回滚、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/vision-fix-r1-publish`（本卡提交在 `ae399dc3`（PUBLISH-VFX-R1 卡）之后，只在 `tools/vision-fix-r1/publish/` 下新增 3 个文件） |
| 新 pack | `r2-v25`：`$P\report.json` 的 `catalog.sha256` / `catalog.bytes`；dev 指针原字节 SHA = `$P\report.json` 的 `pointerFile.sha256`（PUBLISH-VFX-R1 G 步产出，J 步写上线） |
| 切换前原字节（写死） | dev → r2-v24：551 B，SHA-256 `90a040015243337096e11e985c3f1a54848baf853dc567bd94b2715a4f0a24c2`（= `base-r2-v24/dev-pointer.json` = `$W\pointer-rollback.json`）；beta、stable → r2-v23：各 551 B，SHA-256 都是 `607fe216c277f5edd1ef349f48ae75c265ae70b85feaa14c03256d955345e5bd`（= `base-r2-v24/{beta,stable}-pointer.json`；2026-11-24 17:3x 与 17:52 两次只读核过） |
| beta/stable 新指针 | 该渠道线上原文 dict 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键（前 4 个取自 `$P\channels\dev.json`，published_at = prepare 时刻，两渠道同一个）；`schema`、`min_sdk` 0.8.0、`plans`（flare-plans-r2，min_sdk 1.0.2）原样保留——beta、stable 现在都有 `plans`，与 dev 逐字相同。新指针的 SHA 在 C 步 prepare 时算出并写进 `$V\state.json`（因含 published_at，事先写不死） |
| 写入方式 | 与 PUBLISH-VFX-R1 J 步写 `pack/channels/dev.json` **相同的方式**：一次一个对象，文件字节原样，Content-Type `application/json` |
| SDK 预检 | 同 PUBLISH-VFX-R1 H 步：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `473a42a6ac6f7376760428ee51513892e1c7a9d9`（四版 `PoseHubCatalogChannel` 都有 dev/beta/stable，渠道地址 `https://media.uuugk.win/pack/channels/<渠道>.json`） |
| 目录 | `$P` = `F:\PoseHub-v3\app-pack\r2-v25`、`$W` = `F:\PoseHub-v3\work\vision-fix-r1-v25-upload`（都是 PUBLISH-VFX-R1 的，**只读**）；本卡新目录 `$V` = `F:\PoseHub-v3\work\vision-fix-r1-v25-beta-stable` |

`$V` 里（C 步 prepare 生成，之后不要手改）：`channels\beta.json`、`channels\stable.json`（要写的新指针）；`rollback\dev.json`（r2-v24 原文，= `$W\pointer-rollback.json`，本卡不用它写任何东西，只存档）、
`rollback\beta.json`、`rollback\stable.json`（r2-v23 原文，回滚 = 把它原样写回该渠道）；`expected\dev.json`（= `$P\channels\dev.json`）；`state.json`（续跑依据）；`preflight\*.log`（预检日志）。

## 红线
- **只写 `pack/channels/beta.json` 和 `pack/channels/stable.json` 两个对象**，只在 D2 / E2 写，回滚时只写出问题的那个渠道（内容 = `$V\rollback\<渠道>.json`）。**不写 dev.json**（dev 出任何问题都只停下回报）。
- 顺序固定：beta → 回读 → 四版预检 → stable → 回读 → 四版预检。beta 没过预检不碰 stable（gate 会拒绝，退出码 2）。
- 不渲染、不上传其他对象、不删除 / 覆盖任何已有对象（`pack/r2-v*` 目录、成片、语音、plans 一律不动）；`$P`、`$W` 只读，不要重跑 PUBLISH-VFX-R1 的任何一步（`verify_vfx_media.py channels` 也不要跑：它会改写 `$P\verify-channels.json`）。
- 不合并、不推任何分支、不打 tag、不开 PR、不发 Release、不改仓库代码。
- 整机同时只跑这一个任务；前面有渲染 / 上传在跑就等它结束、回报之后再开始。

## 退出码（`pointer_vfx.py`，最后一行都是 JSON）
| 码 | 含义 | 怎么办 |
|---|---|---|
| 0 | 通过 | 按卡继续 |
| 1 | 核对不过（什么都没写或不该再写） | 停下回报最后一行 JSON，**不回滚** |
| 2 | 拒绝（顺序不对 / 已 prepare 过 / 已回滚 / 阶段不对） | 停下回报，或按「续跑规则」 |
| 3 | 回读或预检不过，**必须回滚该渠道** | 按 R 节回滚这个渠道，然后停 |
| 4 | gate：该渠道已经是新指针（续跑） | 跳过写入，直接回读 |

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/vision-fix-r1-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git merge-base --is-ancestor ae399dc3e4774c745e553a48863a25f46df5c559 HEAD; echo $LASTEXITCODE    # 必须 0
$P = "F:\PoseHub-v3\app-pack\r2-v25"
$W = "F:\PoseHub-v3\work\vision-fix-r1-v25-upload"
$V = "F:\PoseHub-v3\work\vision-fix-r1-v25-beta-stable"
$B = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\vision-fix-r1\publish\base-r2-v24"
$PT = "tools/vision-fix-r1/publish/pointer_vfx.py"
python tools/vision-fix-r1/publish/test_pointer.py           # 自测：不联网，约 10 秒
python $PT status --out $V
```
- 自测最后一行必须 `"ok": true`、`"passed": 75`、`"failed": []`；不是就停下回报。
- `$P\channels\dev.json`、`$P\report.json`、`$P\catalog.json`、`$W\pointer-rollback.json` 都必须存在；缺了就停下回报。
- `status` 首次应为 `"prepared": false`、`"next": "prepare"`。**已经 `"prepared": true`**（续跑）：跳过 B、C，按「续跑规则」走。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径。

回报：`git log --oneline -1` 原文、merge-base 退出码、自测最后一行、status 最后一行。

## B. 四个 SDK 临时 worktree（只读用）
在 ugk-3d-pose-sdk 仓库（与 PUBLISH-VFX-R1 H 步同一个仓库；那张卡 K 步已删了它的四个临时 worktree）：
```powershell
cd <ugk-3d-pose-sdk 仓库目录>
git fetch origin --tags; git fetch origin codex/bundled-pack-r2-v24
$T = @{ '0.8.0'='<仓库目录>-vfxptr-080'; '1.0.1'='<仓库目录>-vfxptr-101'; '1.0.2'='<仓库目录>-vfxptr-102'; '1.0.3'='<仓库目录>-vfxptr-103' }
git worktree add --detach $T['0.8.0'] 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1'] 85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2'] e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3'] 473a42a6ac6f7376760428ee51513892e1c7a9d9
foreach ($s in '0.8.0','1.0.1','1.0.2','1.0.3') {
  Copy-Item "$B\..\vfx_preflight_test.dart" "$($T[$s])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"; flutter pub get; Pop-Location
}
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
```
（`<仓库目录>` 换成实际路径；worktree 已存在且在对的提交上就跳过 add。）四个 `flutter pub get` 都必须成功；不成功停下回报。

回报：四个 worktree 路径与 `git -C <worktree> rev-parse HEAD`。

## C. 前置检查 + 生成新指针与回滚原文（只读线上，不写线上）
```powershell
python $PT prepare --out $V --pack-dir $P --work-dir $W
```
退出码必须 0，最后一行 `"ok": true`。它核对：
1. 线上 dev = `$P\channels\dev.json` 原字节（pack r2-v25，SHA = `$P\report.json` 的 `pointerFile.sha256`）；`$P` 的 dev 指针、report、catalog.json 三处 SHA / 字节数一致。
2. 线上 `pack/r2-v25/catalog.json` 能读、SHA-256 与字节数 = dev 指针；用 `verify_vfx_media.py` 同一套结构核对（285 个、265 个与 r2-v24 逐字节相同（含沿用的 h-good-morning）、换片 20 个都是 r2-v25 新键、语音不变）通过；`pack/r2-v25/catalog/catalog.json` 能读、SHA = report。
3. 线上 beta、stable 仍是 r2-v23 原字节（SHA `607fe216…`，= 夹具 blob）。
4. `$W\pointer-rollback.json` = r2-v24 原字节（SHA `90a04001…`）。

- 退出码 1：停下，原样回报 `problems`（典型：「线上 dev 还不是 PUBLISH-VFX-R1 的 r2-v25」= dev 没切完；「线上 beta 不是 r2-v23 原字节」= 有人动过 beta）。不写任何文件。
- 退出码 2（`state.json` 已存在）：不要删 `$V`，按「续跑规则」走。

回报：最后一行 JSON（含 `dev`、`catalog`、`channels.beta/stable.before/after`）。

## D. 切 beta
1. 门禁：
```powershell
python $PT gate beta --out $V
```
   - `0`：做第 2 步。`4`：beta 已经是新指针（续跑），跳过第 2 步直接第 3 步。`1` / `2`：停下回报，**不写**。`3`：按 R 节回滚 beta。
2. 写一个对象：`pack/channels/beta.json`，内容原样用 `$V\channels\beta.json`（字节不改，Content-Type `application/json`），与 PUBLISH-VFX-R1 J 步写 dev 相同的方式。**只写这一个。**
3. 回读（只读）：
```powershell
python $PT readback beta --out $V
```
   - `0`：beta = 新指针原字节，dev 仍 r2-v25，stable 仍 r2-v23 原文，按新指针能读到 r2-v25 目录且 SHA 对。
   - `1` 且 problems 是「仍是 r2-v23 原文（还没写或没生效）」：等 60 秒原命令再跑，最多 3 次；仍是 1 就停下回报（不回滚）。其他 `1`：停下回报。
   - `3`：beta 读到的不是新指针原字节 → 按 R 节回滚 beta。
4. 四版 SDK 线上预检（读 beta 渠道，只读；四版依次跑，不要并行）：
```powershell
New-Item -ItemType Directory -Force "$V\preflight" | Out-Null
foreach ($s in '0.8.0','1.0.1','1.0.2','1.0.3') {
  Push-Location "$($T[$s])\packages\ugk_trainer_runtime"
  $env:VPF_MODE='online'; $env:VPF_CHANNEL='beta'; $env:VPF_BASE_DIR=$B; Remove-Item Env:VPF_PACK_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/vfx_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$V\preflight\beta-$s.log"
  Pop-Location
}
python $PT preflight beta --out $V --log "$V\preflight\beta-0.8.0.log" "$V\preflight\beta-1.0.1.log" "$V\preflight\beta-1.0.2.log" "$V\preflight\beta-1.0.3.log"
```
   判定（脚本逐版核）：`VFX_PREFLIGHT` 行 `sdk` 依次 = 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3、`channel` = `beta`、`mode` = `online`、`outcome` = `updated`、`localPack` = `r2-v24`、`pack` = `r2-v25`、
   `catalogSha256` = 新目录、`actions` 285、`untouchedFieldDiff` 0、`otherFieldDiff` 0、`changedMediaFiles` 60、`badMediaFiles` 0、`missingClips` 0、`textMismatch` 0、`guideSentences` 576、`problems` []、
   日志有 `All tests passed`、`FLUTTER_EXIT 0`。
   - `0`：beta 完成，进 E。
   - `3`：任一版任一项不过 → **按 R 节回滚 beta，然后停**（不切 stable）。

回报：gate、readback、preflight 三条最后一行 JSON；四行 `VFX_PREFLIGHT`（原样，从四个日志里摘）。

## E. 切 stable（D 步 preflight 退出码 0 之后）
与 D 完全相同，只把 `beta` 全部换成 `stable`：
```powershell
python $PT gate stable --out $V            # 0 → 写；4 → 跳过写；1/2 停；3 回滚 stable
# 写一个对象：pack/channels/stable.json ← $V\channels\stable.json（字节原样，application/json，同 J 步方式）。只写这一个。
python $PT readback stable --out $V        # 0 继续；1 同 D3；3 → 按 R 节回滚 stable
# 四版预检：同 D4 的循环，$env:VPF_CHANNEL='stable'，日志写 "$V\preflight\stable-$s.log"
python $PT preflight stable --out $V --log "$V\preflight\stable-0.8.0.log" "$V\preflight\stable-1.0.1.log" "$V\preflight\stable-1.0.2.log" "$V\preflight\stable-1.0.3.log"
```
- readback 另核 beta 仍是新指针（已切好的 beta 被动过就退出 3，回滚 stable 后停下回报）。
- preflight `3` → **只回滚 stable**（beta 已通过，保持 r2-v25 不动），然后停。

回报：同 D（三条最后一行 JSON + 四行 `VFX_PREFLIGHT`）。

## R. 回滚某个渠道（只在 gate / readback / preflight 退出码 3 时做）
1. 写一个对象：`pack/channels/<渠道>.json`，内容原样用 `$V\rollback\<渠道>.json`（r2-v23 原字节，SHA `607fe216…`），与 J 步同一方式。**只写出问题的那个渠道，不写 dev。**
2. 核对：
```powershell
python $PT rollback-verify <渠道> --out $V
```
   必须 `0`（线上 = 回滚原文；`state.json` 记为 `rolled-back`）。`1`：等 60 秒重跑，最多 3 次，仍 1 就停下回报。
3. 停下，回报：「r2-v25 切 <渠道> 预检/回读不过，已回滚 <渠道>」+ 失败那条的最后一行 JSON（`problems` 原文）+ rollback-verify 最后一行 + `python $PT status --out $V` 最后一行。之后本卡不再继续（gate 会拒绝）。

## F. 收尾与最终回报
```powershell
python $PT report --out $V
python $PT status --out $V
```
- report 退出码 0、`"ok": true`：dev / beta / stable 三个都是 `r2-v25`，每个渠道 `sha256` = `after`。status `next` = `report`。
- 删四个临时 SDK worktree：`git -C <ugk-3d-pose-sdk 仓库目录> worktree remove <每个 $T>`（只删这四个）。Pose-Hub 工作树保持在本卡提交；`$P`、`$W`、`$V` 全部保留。

**最终回报格式（固定，每个渠道一行）**：
```
r2-v25 切 beta/stable 完成（或：停在 <渠道>，已回滚）
dev    before 90a04001…(r2-v24)  after <report.channels.dev.after 前 12 位>(r2-v25)  （PUBLISH-VFX-R1 已切，本卡未写）  回滚文件 F:\PoseHub-v3\work\vision-fix-r1-v25-beta-stable\rollback\dev.json
beta   before 607fe216…(r2-v23)  after <前 12 位>(r2-v25)  预检 0.8.0/1.0.1/1.0.2/1.0.3 = <updated/r2-v25/beta ×4 或失败项>  回滚文件 F:\PoseHub-v3\work\vision-fix-r1-v25-beta-stable\rollback\beta.json
stable before 607fe216…(r2-v23)  after <前 12 位>(r2-v25)  预检 0.8.0/1.0.1/1.0.2/1.0.3 = <同上>                         回滚文件 F:\PoseHub-v3\work\vision-fix-r1-v25-beta-stable\rollback\stable.json
```
+ report 最后一行 JSON 原文。

## 续跑规则（速查）
任何时候中断（断电 / 重启 / 被关），重新打开 PowerShell，从 A 的 `cd` 起（跳过 `git checkout`，`git log -1` 仍应是同一提交），设好变量，然后看：
```powershell
python $PT status --out $V
```
| `next` | 怎么做 |
|---|---|
| `prepare` | 从 C 做 |
| `gate beta` / `gate stable` | 从该渠道第 1 步做（已切好并验证过的 beta 不会再出现：它的阶段是 done，直接跳过） |
| `readback <渠道>` | 新指针已写上去：跳过门禁和写入，从该渠道第 3 步做 |
| `preflight <渠道>` | 回读已过：只重跑该渠道第 4 步（四版预检只读，可重跑） |
| `rollback <渠道>` | 上次回读 / 预检不过还没回滚：做 R 节 |
| `停：…` | 已回滚或线上是未知内容：停下回报 status 原文 |
| `report` | 两个渠道都已切好并通过：做 F |
- `prepare` 只能成功一次：`$V\state.json` 已存在就拒绝（退出码 2）——**不要删 `$V`**，按上表走。gate 对已写好的渠道返回 4（不重写）；readback / preflight / report 重跑结果不变（`test_pointer.py` 场景 6 覆盖）。
- B 步的 SDK worktree 中断后已存在：跳过 add，确认 `rev-parse HEAD` 对得上即可。

## 附：脚本与文件（本卡新增，`tools/vision-fix-r1/publish/`）
| 文件 | 作用 |
|---|---|
| `POINTER-VFX-R1-BETA-STABLE.md` | 本卡 |
| `pointer_vfx.py` | prepare / gate / readback / preflight / rollback-verify / status / report。不写任何线上对象；取数与退避、目录结构核对复用 `verify_vfx_media.py`，指针写法复用 `build_r2_v25.py`（只换 5 个键 + `validate_catalog_pointer`） |
| `test_pointer.py` | 沙箱自测（不联网，本地模拟线上目录；用 `build_r2_v25.py --dry-run` 的真实结构目录）：正常两渠道、dev 还不是 v25、beta 被改过（prepare 前 / 后）、stable 被抢先改、预检失败触发回滚（读错渠道 / 缺结果行 / flutter 失败 / pack 不对 / 字段被改 / sdk 顺序错，stable 失败只回滚 stable）、回读字节不对触发回滚、不允许的键被改（min_sdk / plans / 加键 / 删键 / schema）、续跑幂等、UTF-16 日志 |
| 复用（不改） | `vfx_preflight_test.dart`（`VPF_MODE=online VPF_CHANNEL=beta|stable`）、`verify_vfx_media.py`、`base-r2-v24/`、`gitbytes.py`、`tools/app-pack/catalog_pointer.py` |

## 附：需要 hark-sk / 开哥知道的（发卡前看）
1. 指针写入本身不在脚本里（与 r2-v18…r2-v25 切 dev 一样由渲染机的上传方式写），脚本只做写前门禁、写后回读和判定；所以「写」和「回滚写」两处是人工照抄的一步，门禁 / 回读把住前后。
2. beta、stable 的新指针用同一个 published_at（C 步 prepare 时刻），不是各自切换的时刻。
3. 线上预检用的是真实网络：SDK 1.0.2 / 1.0.3 会顺带拉 plans（flare-plans-r2，未改），预检只判定目录结果，`events` 原样记录在日志里不判定。
4. CDN 若缓存指针，回读可能短时间读到旧字节：D3/E3 的「仍是原文」按 60 秒 × 3 次重读处理，仍旧就停下回报，不回滚（没有证据写错）。
