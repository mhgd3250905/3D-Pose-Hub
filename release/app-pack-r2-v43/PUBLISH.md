# r2-v43 发布卡

2026-12-03，r2-v43 已上线 dev、beta、stable。公开目录收录 340 项，含 339 项训练动作与 1 项 Air Flare 展示。在 r2-v42 的 328 项基础上新增 12 项训练动作，原有动作记录与共用语音沿用。目录 7,233,920 字节，SHA-256 为 22bff051b3d82fd8063c795de9602d53f09ce60e829e8de823923919e8e386b3。[公开目录](https://media.uuugk.win/pack/r2-v43/catalog.json) · [发布回执](publication.json)

## 源码与验收

合入 c0164245（10 项）和 c9866416（2 项），main 合并提交为 46785aac0b61bc528ccb902dc7bb9567dd9beca3。注释标签 milestone-2026-12-full-body-gaps-r3 指向该提交，标签对象为 31492275433db93b31b7ec8fb66e320ea3390bfe。指定基线 9a2e1594 已包含在合并前远端 main 892520b7 的历史中，保留这段远端历史。

全量双语文案 343 份、节拍口令命中 0，严格 AI 标签覆盖 394 项，动作库索引核对通过，可移植性 7/7。全量 verify 中 _thomas-sup-wrist-r2.mjs 的既有哈希差异按本次授权豁免，两组新动作的冻结源检查通过。

两批渲染 2 号输出的根 SHA256SUMS、成片 manifest、3,117 张 RGBA 母帧与 15 份几何证据逐项核对。12 段视频、12 张已验收封面按原字节打包，生成 12 张透明缩图。[成片核对](media-export-summary.json) · [媒体回执](media-receipts.json)

### 验收豁免

| 动作 | 首尾差异像素 | 首尾角差 |
| --- | ---: | ---: |
| h-doorway-bar-foot-assisted-full-pull-up | 46 | 0.188° |
| h-doorway-bar-full-chin-up | 19 | 0.075° |
| n-seated-straddle-active-fold | 136 | 0.179° |
| h-quadruped-palm-lift | 693 | 0.021° |

四项循环衔接差异沿用开哥发布单中的成片验收批准。

## 语音

12 项按 r2-v42 的 voice.py 流程使用免费 Edge TTS 生成 128 条中英音频，含基础语音 120 条和动作自写引导 8 条。128 条技术核验与完整解码通过，失败 0，本批待产 0。19 条基础阶段提示沿用提前调度标记。[合成记录](voice-run.json) · [完整解码审计](voice-audit-v43.json) · [语音对象回执](voice-receipts.json)

### 人工试听登记

2026-12-03，本机 Whisper `large-v3-turbo` 对 128 条已发布音频独立转写并与合成脚本对照，中英各 64 条。`small` 复核 40 条转写差异，`base` 复核其中 24 条。**自动核验通过 116 条，12 条转写差异待人工听辨。** 三个模型的转写用于定位疑点，人工听辨结果待登记。128 条语种识别均与脚本相符。

2026-12-03 人工试听结论为 11 条通过。第 9 条改名为「手腕哑铃下摆」后重新合成并试听通过，已随 [r2-v44](../app-pack-r2-v44/PUBLISH.md#语音与人工试听) 发布。

128 条成品与原始合成音频逐一进行波形对齐，首尾均未见语音丢失迹象。以 10 ms RMS 窗、−50 dBFS 为静音阈值，最长连续静音 0.30 秒，超过 1.5 秒的条目为 0。响度为 −16.5 至 −15.9 LUFS，真峰值为 −3.7 至 −1.3 dBTP，削波、音量异常和疑似爆音均为 0。

| 动作 ID | 语言 / 片段 | 脚本与待辨听差异 |
| --- | --- | --- |
| `h-doorway-bar-foot-assisted-full-pull-up` | `zh / phase.start` | 「屈臂上拉」中的「屈」均转为「去」，其余转写也有差异 |
| `h-prone-hand-behind-back-lift-off` | `zh / name` | 「俯卧」转为「扶握」或「服握」 |
| `h-quadruped-palm-lift` | `zh / primaryCue` | 「压实」有两次转为「压式」 |
| `h-quadruped-palm-lift` | `en / phase.start` | `Lift palms` 有两次转为 `Left palms`，一次与原文一致 |
| `h-quadruped-palm-lift` | `en / g.rem.0` | `Elbows` 三次均转为 `Elbow` |
| `h-quadruped-palm-lift` | `en / g.rem.1` | `wrists` 和 `hips` 出现 `rests` 和 `hip` 两种差异 |
| `h-seated-band-ankle-eversion` | `zh / phase.end` | 「脚回正」三次均转为「小回正」 |
| `h-seated-band-ankle-eversion` | `en / name` | `Eversion` 三次均转为 `aversion` |
| `h-supported-dumbbell-wrist-ulnar-deviation` | `zh / name` | 「偏」有两次转为「片」，一次为与「偏」同音同调的「篇」 |
| `h-supported-dumbbell-wrist-ulnar-deviation` | `en / phase.end` | `wrist` 三次均转为 `rest` |
| `h-wall-half-kneeling-thoracic-sweep` | `en / name` | `Wall` 三次均转为 `while`，其中一次 `kneeling` 转为 `nailing` |
| `t-standing-neck-isometric` | `en / primaryCue` | 三次均将句首 `Hand` 转为 `Head`，将 `stays` 转为 `stay` |

本机抽检包为 `F:/动作产物/r2-v43-voice-spotcheck/r2-v43-voice-spotcheck.zip`，每项各抽一条中文和英文，共 24 条。优先抽取待辨听条目。内附动作 ID、语言、原文、ASR 转写、时长和音频 SHA-256。完整 128 条对照及待复核清单保存在同一目录。

## 对象与渠道

R2 条件追加 169 个对象，合计 12,673,072 字节。认证与匿名回读覆盖全部 169 个对象。SDK 0.8.0 和 1.0.3 本地验证 36 个媒体对象、128 条语音的字节和哈希，并解码抽检 4 段视频和 24 条中英语音。各通道依次保留原始指针、用 ETag 条件更新、认证和匿名回读、再用 SDK 1.0.3 走线上预检。[上传回执](upload-receipts.json) · [匿名回读](verify-public.json)

| 渠道 | r2-v42 → r2-v43（UTC+08:00） | SDK 1.0.3 |
| --- | --- | --- |
| dev | 2026-12-03T16:21:33+08:00 | updated，24 条语音与 4 段视频完整解码 |
| beta | 2026-12-03T16:23:37+08:00 | updated，24 条语音与 4 段视频完整解码 |
| stable | 2026-12-03T16:25:23+08:00 | updated，24 条语音与 4 段视频完整解码 |
