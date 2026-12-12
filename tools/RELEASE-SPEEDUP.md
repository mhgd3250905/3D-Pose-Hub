# 发布提效 r1（publish-speedup-r1）

分支 `codex/publish-speedup-r1`（基于 main `96263447`）。开哥 2026-12-08 09:02 同意方案。
本分支**只加工具和文档**：不改任何现有发布卡、不改 `tools/<release>/` 里的任何脚本、不碰 R2 / 指针 / SDK 仓库。
新工具在 `tools/publish-speedup/`，以后的发布卡（r2-v47 起）按「接入方式」一节接入。

参考：`codex/voice-fitness-1207-r2v46 @ 6826fb70`（`tools/voice-fitness-1207/`、`PUBLISH-r2-v46.md`）、
`codex/pack-fitness-1207-publish`（`tools/pack-fitness-1207/`、`PUBLISH-r2-v45.md`）。这两套工具还没进 main，本分支不带它们。

---

## 1. r2-v46 实际耗时（总计 10 小时 37 分，渠道快照 → 最终复核）

| 步 | 实际 | 内容 | 慢在哪 |
|---|---|---|---|
| 0–C | ~10 分 | 基线、自测、快照、check-only | — |
| D | **1:15:22** | build 34 秒、verify local 4 秒、**verify absent 1:14:43** | 3492 个对象串行 GET，平均 1.28 秒一个 |
| E | ~6 分 | 本地八版 SDK 预检（读盘） | — |
| F 上传 | **2:51** | 3492 个对象 GET→PUT→GET，间隔 0.2 秒 | 串行，约 25 个/分钟 |
| F 回读 | **1:12** | `readback` + `verify online`，两遍各 3492 个 | 串行，而且两遍查的是同一件事 |
| G | **2:05** | 候选指针八版预检 | 1776c55 全量 3488 条撞 30 分钟时限（白跑 ~57 分）后手改 90 分钟重跑 49:28 |
| H | **1:27** | 切 dev + 八版线上预检 | 1776c55 又全量 ~50 分；其余七版各抽 356 条 |
| I | **1:28** | 切 beta + 八版线上预检 | 1776c55 又全量 50:39；其余七版各 356 条 |
| J/K | ~3 分 | 收尾 | — |

一句话：**同样的 3488 条录音，在线上被完整下载核对了 6 遍**（absent、readback、online、G/H/I 三遍全量），外加七个旧 SDK 每轮各抽 356 条；全部串行。

---

## 2. 本分支改了什么

### 2.1 并发公网核对 `tools/publish-speedup/pverify.py`（要求 1）
- 替代 `verify_*.py absent / online` 和 `publish_*.py readback` 里的串行循环。每个对象发的请求**与串行版完全相同**（同 UA / no-cache 头、60 秒超时、404 = 不存在、429 / 5xx / 断网按 2-4-8-16-32-60 秒退避重试、其他状态码直接报错），只是同时有 N 个在飞。
- `--workers` 可配，**默认 16**（环境变量 `PUBLISH_VERIFY_WORKERS` 也行；`--workers 1` = 原来的串行顺序）。
- 失败自动重试：每个对象自带完整退避链；任一 worker 碰到 429，**所有 worker 一起暂停**（共享 Pacer），不会越并发越被限流；池子跑完后，仍是网络错误 / 429 / 5xx 的对象再单独完整重试一轮（确定的回答——200、404、403——不重查，和串行报告一致）。
- 结果按 plan 顺序放回：汇总（`checked / absent / alreadyIdentical`、`checked / passed / failed`）、问题列表、逐对象记录（状态、字节、sha256、Content-Type、错误）**与串行逐条相同**。
- `--compare-serial`：跑完并发再跑一遍串行，逐对象比对，不一致就退出 1（审计 / 自测用）。`--records out.jsonl` 输出逐对象记录。
- 只读，从不写线上。最后一行 JSON，退出码 0 / 1（与 `verify_*.py` 同约定）。

### 2.2 预检超时改参数（要求 2）
- `tools/publish-speedup/preflight_kit.dart`：`PreflightSettings.fromEnv` 读 `PREFLIGHT_TIMEOUT_MIN`（**默认 90 分钟**），测试写 `timeout: Timeout(kit.timeout)`，**不再需要手改测试文件**。
- `run_preflight.py --timeout 90`（默认 90，也读环境变量 `PREFLIGHT_TIMEOUT_MIN`）把它传给测试；进程本身到 `timeout + 15` 分钟强制结束并记 `FLUTTER_EXIT 124`，不会挂死。

### 2.3 预检分级（要求 3）
三档（目录本身每档都完整解析、逐字段比对、核录音描述；差别只在下载并核字节的录音条数）：

| 档 | 下载核对的新录音 | r2-v46 规模 |
|---|---|---|
| `full` | 全部 | 3488 |
| `sample` | 每个新动作 1 条 + 固定种子再抽 64 条 | 248 + 64 = 312 |
| `catalog` | 不下载录音（目录 / 描述 / 讲解片段齐全仍全查） | 0 |

默认计划（`tiers.plan_for`）：

| 步 | 全量版 SDK（如 1776c55） | 其余 SDK |
|---|---|---|
| E local（读盘） | full | full |
| G candidate（首次线上） | **full（整次发布唯一一次线上全量）** | sample |
| H / I online（切渠道后） | **sample**，种子 `"<pack>:<渠道>"`（dev、beta 抽到不同的录音） | catalog（`--others-online sample` 可改回抽检） |
| 任何步加 `--full` | full | full |

- 抽样是确定的：录音得分 = `sha256("<seed>\n<path>")`，每动作取得分最小的 1 条，再从剩下的取最小的 64 条。Python（`tiers.py`）与 Dart（`preflight_kit.dart`）算法一致，`test/vectors.json` 两边都测。
- 测试日志多打 `voiceTier / voiceCheckedCount / voiceCheckedOk / sampleDigest`；`tiers.check_voice_line` 用本地目录算出应抽的条数和摘要来核，日志不能「说抽了其实没抽」。
- Dart 侧录音下载改为 `PREFLIGHT_CONCURRENCY`（默认 8）并发，全量那一次也从 ~50 分钟降到几分钟。
- `run_preflight.py` 代替卡里的 PowerShell `foreach`：按档位给每个 SDK 设好环境变量（含旧的 `<PREFIX>_VOICE`，不带 kit 的老测试也能跑），日志名与卡一致（`local-*`、`candidate-*`、`<渠道>-*`），格式不变（输出 + `FLUTTER_EXIT n`，另加一行 `PREFLIGHT_RUN {json}` 记档位和用时）。`--parallel N` 可同时跑几个 SDK（默认 1）。`--dry-run` 只打印计划。
- 理由：录音字节与 SDK 版本无关，SDK 版本只影响**解析**。字节在 G 由全量版 SDK 线上全量核过一次、又由 `pverify online` 逐个核过；H / I 要证明的是「切换后这个渠道这一版 SDK 能正常拉到并解析」，目录全量 + 抽检就够。

### 2.4 示例：r2-v46 测试接入 kit
`tools/publish-speedup/examples/p46_preflight_test.kit.dart`（= `6826fb70` 的 `p46_preflight_test.dart` 接上 kit，差异见 `examples/p46-to-kit.diff`）。目录相关检查一条没改；只换了超时、档位选择、并发下载和多打的几个字段。r2-v47 起的 `pNN_preflight_test.dart` 照这个改法写。

---

## 3. 预计每次发布省多少（以 r2-v46 规模估）

| 步 | r2-v46 实际 | 用 r1 工具后（估） | 依据 |
|---|---|---|---|
| D absent | 1:14:43 | **5–8 分** | 16 路并发；沙箱 3492 对象假服务器实测 7.8–11.9 倍（两次运行；2 核、服务端和客户端同机，真实网络延迟主导时更接近 16 倍） |
| F readback + online | 1:12 | **5–10 分** | 同上；建议合成一遍（见 4.1），则约 5 分 |
| G | 2:05 | **20–30 分** | 不再撞时限；1776c55 全量并发下载约 5–10 分；七版各抽 312 条 |
| H | 1:27 | **10–15 分** | 1776c55 抽 312 条；七版只核目录 |
| I | 1:28 | **10–15 分** | 同 H |
| 其余（0–C、E、F 上传、J/K、步间等待） | ~3:10 | ~3:10 | 本 r1 未动 |
| **合计** | **10:37** | **约 4:00–4:30** | 省约 6–6.5 小时 |

**说实话：只用 r1 工具大约 4 小时出头，还没稳进 4 小时以内。** 剩下最大的一块是 F 上传 2:51（串行 GET→PUT→GET + 0.2 秒间隔，约 25 个/分钟）。不在本次范围，建议作为 r2：
- 上传 4 路并发（每个对象仍然 `If-None-Match: *` 只追加、PUT 后回读核 sha，`catalog.json` 仍等其余全部成功后最后单独传），总限速仍 4 MB/s → 约 40–50 分钟。这样合计约 **2:00–2:30**。
- 上传本身就逐个回读核 sha，之后的 `readback` 可以省掉，只留一遍匿名公网 `pverify online`。

---

## 4. 发布卡闸口合并建议（**只是建议，本分支没改任何现有卡**）

1. **F：`readback` 与 `verify online` 合成一遍。** 两条命令都匿名 GET 全部 3492 个对象、核字节和 sha，online 还多核 Content-Type。留 `pverify online`（并发）一遍，由它写 `verify-public.json` 给 `prepare` 用。
2. **D 的 absent 与 E 的本地预检同时跑。** 都只读：absent 走网络，E 只读盘，互不依赖。
3. **0 / A / B / C 合成一次回报，D + E 合成一次回报。** 这几步都只读，中途不需要人判断；出错照样停下回报。
4. **H 通过后自动进 I（已获授权的前提下）。** 卡里已有「预检不过自动回滚该渠道」；开哥事先同意了 dev、beta 都切，H verdict 退出 0 就继续 I，不再等一次人工放行（r2-v46 这一等是 06:52→06:57）。
5. **SDK 版本清单定期清理。** 八版里有临时锁定版（如 `1.0.3-detail` = PR #37 的临时提交）；没有 App 在用的版本，由 SDK 维护方确认后从清单去掉，每一步少跑一份。要不要去哪一版，由开哥 / SDK 维护方定。
6. **保留不动的闸口**：B 快照、build 的强核、上传只追加 + 已存在且不同就停、`If-Match` 切指针 + 回读、预检不过自动回滚、E 本地八版全量、G 的一次线上全量。这些便宜又是兜底，不建议合并。

---

## 5. 设计草案：视频和语音合成一次发布（**只是草案，不实现**）

**现状**：新动作先发视频包（r2-v45：成片 + 封面，语音 `pending-voice`），再发语音包（r2-v46：同目录只补语音）。两张卡各走一遍 快照 → build → absent → 上传 → 回读 → 三轮 SDK 预检 → 两次切指针；中间还要等人协调（r2-v45 切 dev 后停住，等 r2-v46 再切 beta）。

**目标**：一个 pack 版本同时带新成片和新语音，一张卡、一遍核对、每个渠道只切一次。

**流程**
1. 语音与渲染并行准备：语音只依赖定稿文字（v3-text、voiceGuide）和动作节拍（spec），不依赖成片，渲染机出片时沙箱同时合成并做技术核验，录音随分支提交（同 r2-v46）。
2. 一个 build：以当前线上包为基线，先合入新动作的媒体（`build_pack` 那一段），再在同一个输出目录补语音（`build_voice_pack` 那一段），只写一次 `catalog.json`。`plan.json` 顺序：成片 / 封面 → 录音 → 3 个目录附件 → `catalog.json` 最后。
3. 一遍 `pverify absent`、一遍上传、一遍 `pverify online`。
4. 预检同 r1 分级：E 本地八版全量（媒体 + 录音），G 全量版 SDK 线上全量一次，H / I 抽检（每个新动作至少 1 个媒体 + 1 条录音）。
5. 每个渠道切一次，回滚文件 = 切换前原字节，规则不变。

**闸口 / 退路**
- build 强核：新动作的媒体和录音**都齐**才出包；任何一条缺 → 退出 1。
- 语音没准备好（文案还在审、TTS 失败）：退回两段式——照旧先发媒体包（`pending-voice`），语音下一版补。build 加 `--media-only` 开关即可，不需要另一套工具。
- 回滚范围变大：一次回滚同时撤掉新成片和新语音。新动作本来就是一起上线的，可以接受；只想撤语音时，发一个「语音退回 pending」的新版本，不手改指针。

**要先定的**
- 文案审核时间点要前移到渲染完成前（现在是渲染后再补文案、审文案）。
- SDK 兼容：合包后旧 SDK 第一次看到的新动作就带 `voice: ready`；r2-v46 已经证明八版都能解析这种形态，问题不大，但第一次合包要在 E 步专门核一次。
- 工具：把 `pack-fitness-1207` 和 `voice-fitness-1207` 两套里通用的部分（快照、Gate、上传、prepare / apply / verdict）抽成 `tools/publish-core/`，每次发布只写 build 和常量。这样也不用每版复制 500 行脚本。

**预计**：每一对「视频包 + 语音包」少跑一整张卡：用 r1 工具算约少 1–1.5 小时机器时间（快照、build、两轮核对、三轮预检、两次切指针），再加上两卡之间的人工协调等待。

---

## 6. 接入方式（r2-v47 起的发布工具）

**公网核对**（在 `verify_xxx.py` 里，保留各自的 `plan_rows()` 范围检查）：
```python
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "publish-speedup"))
import pverify as PVX

def cmd_absent(pack, workers):
    rows, _, _, probs = plan_rows(pack)
    pacer = PVX.Pacer()
    fetch = PVX.make_fetch(origin=os.environ.get("P47_ORIGIN"), pacer=pacer)   # 测试用目录照旧
    summary, more, _ = PVX.run("absent", rows, fetch, workers=workers, pacer=pacer)
    out(not (probs + more), **summary, problems=(probs + more)[:30])
```
`cmd_online`、`publish_*.py readback` 同理（`"online"`）。卡里 D / F 的命令加 `--workers 16`。
不改工具时也可以直接用 CLI：先跑 `verify_xxx.py local $P`（范围检查），再 `python tools/publish-speedup/pverify.py absent $P`。

**SDK 预检**：
- 测试文件：`import 'preflight_kit.dart';`，照 `examples/p46-to-kit.diff` 改（超时、档位、并发下载、多打 4 个字段）。
- 卡里 E / G / H / I 的 `foreach` 换成一条：
```powershell
python tools/publish-speedup/run_preflight.py --step online --channel $ch --prefix P47 `
  --test p47_preflight_test.dart --test-src "$T0/p47_preflight_test.dart" --kit tools/publish-speedup/preflight_kit.dart `
  --sdk 0.8.0=$($T['0.8.0']) ... --sdk 1776c55=$($T['1776c55']) --full-sdk 1776c55 --pack r2-v47 `
  --env P47_BASE_DIR=$P46 --unset P47_PACK_DIR --unset P47_PLANS_DIR --logs "$W\preflight" --timeout 90
```
- verdict：全量版 SDK 和 `sample` / `catalog` 档的旧 SDK，用 `tiers.expected(...)` + `tiers.check_voice_line(...)` 核语音字段（见第 7 节兼容性）。

---

## 7. 和现有卡的兼容性

- **现有卡、现有脚本一个字节没动**；r2-v45 / r2-v46 的卡照旧能跑。本分支不带 `tools/voice-fitness-1207/`、`tools/pack-fitness-1207/`（它们不在 main）。
- **`catalog` 档日志过不了旧 verdict。** 旧 `publish_voice.preflight_problems` 要求 `newVoiceFiles` 非 0 且等于 `newVoiceFilesOk`；`catalog` 档这两个是 0 → 会报「新录音 0/0」。`full` 档（`voiceChecked` 仍是 `"all"`、条数 = 全量）和 `sample` 档（两数相等且非 0）旧 verdict 能过。所以：新卡的 verdict 要按档位用 `tiers.check_voice_line`；还没改 verdict 的卡就用 `run_preflight.py --others-online sample`。
- **`pverify.py` 的 CLI 不做各版的范围检查**（对象键前缀、目录描述对得上等），只核 plan 里的字节 / sha / Content-Type。范围检查仍靠各版 `verify_xxx.py local`，或像第 6 节那样在工具里先 `plan_rows()` 再调 `PVX.run`。
- `run_preflight.py` 写的日志是 UTF-8 无 BOM；旧的 `parse_log` 用 `utf-8-sig` 解码，有没有 BOM 都能读。
- Windows：`run_preflight.py` 用 `shutil.which` 把 `flutter` 解析成 `flutter.bat`；路径都用 `Path`。
- 示例测试 `p46_preflight_test.kit.dart` 在沙箱对 SDK `1776c55` 跑了 `dart analyze`：和原 `p46_preflight_test.dart` 的诊断一一对应，没有新增（沙箱这份 SDK 检出缺 `package:ugk_coach`，原文件报同一个错）。**还没有在真 SDK 上 `flutter test` 跑过示例**，第一次用要在 E 步（本地、读盘）先跑一遍。

---

## 8. 自测（沙箱）

```bash
python tools/publish-speedup/test_speedup.py           # 17 项，约 80 秒（含 3492 对象对比）
python tools/publish-speedup/test_speedup.py -k quick  # 跳过 3492 对象那项
cd tools/publish-speedup && dart pub get && dart test  # preflight_kit 5 项
```
- 假「公网」（本机 HTTP 服务器）带：随机延迟、1/5 对象 404、Content-Type 错、字节和 plan 不同、先 503 两次再好、先 429 一次、一直 500、403。并发 16 路与串行逐对象记录、汇总、问题列表**完全相同**（absent、online 都测）；`--workers 1` 同时在飞只有 1 个；429 让所有 worker 一起暂停；CLI `--compare-serial` 报 `identicalToSerial: true`。
- r2-v46 规模（3488 + 4 = 3492 对象，每 97 个插一次 503）：absent 串行 30.8 秒 → 16 路 2.9 秒，online 31.0 → 2.6 秒（最终代码那次；更早一次 31.1→4.0、31.0→3.4），结果逐条一致。
- 分级：计划矩阵、抽样确定性、每个新动作都覆盖到、dev / beta 抽到不同录音、摘要核对；Python 与 Dart 用同一份 `test/vectors.json`。
- `run_preflight.py`：用假 flutter 核档位、环境变量（含 `--unset` 不泄露）、日志名和格式、失败退出码、超时强制结束（`FLUTTER_EXIT 124`）、用法错误、`--dry-run`。

## 9. 文件

| 文件 | 作用 |
|---|---|
| `tools/RELEASE-SPEEDUP.md` | 本文 |
| `tools/publish-speedup/pverify.py` | 并发公网核对（库 + CLI） |
| `tools/publish-speedup/tiers.py` | 预检分级：计划矩阵、确定性抽样、日志核对 |
| `tools/publish-speedup/preflight_kit.dart` | 预检测试用：超时 / 档位 / 抽样 / 并发下载 |
| `tools/publish-speedup/run_preflight.py` | 多版本 SDK 预检运行器（替代卡里的 foreach） |
| `tools/publish-speedup/examples/p46_preflight_test.kit.dart`、`p46-to-kit.diff` | r2-v46 测试接入 kit 的示例 |
| `tools/publish-speedup/test_speedup.py`、`test/preflight_kit_test.dart`、`test/vectors.json`、`pubspec.yaml` | 自测 |
