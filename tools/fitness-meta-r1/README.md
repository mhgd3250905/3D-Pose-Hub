# fitness-meta-r1（qua 线）动作 SDK 元数据补全 — 样板 3 条

本轮约 112 条健身新动作的 SDK 元数据由 mhgd 与 qua 各做 56 条；本目录是 qua 线的工具与自查结果。先出 3 条样板（单侧 / 计时 / 带器械）互审定口径。

## 样板
| 类型 | id | 剂量 | training |
|---|---|---|---|
| 单侧（左右轮流） | h-reverse-lunge-knee-drive | 3 组 × 每侧 8 次，休 60 s | rep_alternate，一侧 3.6 s（2.2/0.6/0.8），left+right，repSeconds 7.2，startingSide right |
| 计时 | h-db-farmer-walk | 3 组 × 30 s，休 60 s | hold（App 计时） |
| 带器械 | h-db-arnold-press | 3 组 × 10 次，休 60 s | rep_updown，4.0 s（1.5/0.5/2.0） |

计时样板用 h-db-farmer-walk（qua b8）替代 h-forearm-plank-rock：前臂平板前后摆真实是一前一后计次的动态动作（同批 hip-twist 也是左右轮流计次），按次数更合理，留到批量里按 reps 做。

## 口径
- 文字：catalog/production/v3-text/STYLE.md（r3 + §8 voice-no-tempo-r1 + §9 教练口吻）全文重写；草稿书面腔不保留。中文名已与 main + 全部远端分支的 v3-text 查重，无重名。
- 节奏：training.phases 按真实带练 3–4 s/下（rep_alternate 指一侧一下），不照动画时长。
- 单侧：startingSide 取动画先做的一侧（侧卧/侧撑类取发力的腿或手臂）；剂量写每侧；换边要翻身的加 sideSwitchSeconds 10，原地换手不加。
- ai-tags：catalog/ai-tags/actions/<id>.json，difficulty 与 v3-text tags.difficulty 同值，source.textSha256Lf 钉当前文本。
- coverFrame：动作最有代表性的峰值帧，帧号 0..frames-1，按 render.mjs 口径 Math.round(秒 × 30)；默认用 spec stillAt，stillAt 不在峰值时取顶点停留中点（阿诺德推举取 2.8 s 头顶伸直，而不是 stillAt 1.6 s 的转腕途中）。理由见 meta.json coverReason。
- scenes：build_r2_v41 / v43 口径 = ai-tags scenes ∩ 规范场景（home/office/gym/outdoor/hotel），不写进 v3-text。
- definitionComplete / missingRequiredFields：照 build_r2_v41 action_and_drill() 读取和 require 的字段自查（meta_check.py 文档串列出），另加 text.py 全部校验、ai-tags 难度一致与 textSha 一致。肌群/类别/体位码以已发布 r3 文本用过的码为准（发布 taxonomy 不在仓库内）。

## 工具
- `write_text_samples.py` / `write_ai_tags.py`：本次 3 条样板的写入脚本（留档；源文件以 JSON 为准）。
- `voice_fill.py`：直接从 v3-text + spec + recipe 生成 packages/<id>/definition.json、voice-manifest.json、voice-guide-manifest.json 与 voice/ 下 m4a；复用 tools/app-pack/voice_fill_r2_v42.py 的 define()/produce()/checked_clip()（每段 3 次重试），cue points 用 spec_pulse.mjs，输出格式与 v42/v43 产物一致。串行，外层用 `/workspace/bin/heavy --`。
- `meta_check.py`：生成 meta.json（每条 coverFrame / scenes / definitionComplete / 语音摘要）。

```
I=h-reverse-lunge-knee-drive,h-db-farmer-walk,h-db-arnold-press
python3 tools/action-package-v3/text.py --ids $I && python3 tools/action-package-v3/text.py --ids $I --tempo
PYTHONPATH=/workspace/work/pylib /workspace/bin/heavy -- python3 tools/fitness-meta-r1/voice_fill.py --out /workspace/work/meta-r1-out --ids $I
node tools/app-pack/spec_pulse.mjs --specs <3 specs> --fps 30 > /workspace/work/meta-r1-pulse.json
python3 tools/fitness-meta-r1/meta_check.py --out /workspace/work/meta-r1-out --pulse /workspace/work/meta-r1-pulse.json --ids $I
```

## 语音产物（不进 Git）
产出根 `/workspace/work/meta-r1-out`（packages/<id>/、voice-cache/、voice-run.json）。Hub 标准音色 Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%；人工试听 pending。

| id | voice-manifest SHA-256 | voice-guide-manifest SHA-256 | clips（基础+引导） | auditFailed | coverFrame / frames | scenes |
|---|---|---|---|---|---|---|
| h-reverse-lunge-knee-drive | f4b859906c1472b7583e4e638b489452d260d681746f6256d7179ecc7a2110ce | c69f4e6e8b05ea21129f908ddfe71f6e4a58647ce7fadcd443c8de6d0a940430 | 10+4=14 | [] | 95 / 240 | home, gym, hotel, outdoor |
| h-db-farmer-walk | 2c16440fe6f6e8cbea23dd8e22e84f9f66566c59f617f2fea121551000c28e63 | 7b4aa47d7bdd457b8654bca5869ebf9a74f7dbf45f9b10bc5bdb1694cffc1c0c | 10+6=16 | [] | 14 / 240 | home, gym |
| h-db-arnold-press | a7fa0df18c39f14a6d34cf20f5fc3846930c00567fcffa598fe8e260ab6b787f | c15272e0494d97d71bc734e53eb4da6021e0c4c7762254ee7beed8678facce3d | 10+4=14 | [] | 84 / 300 | home, gym |

两份 manifest 均 technical-passed。scheduleEarly（相位句长于动画相位间隔）后撤弓步 4、农夫走 4、阿诺德 0；voice-no-tempo-r1 起训练中不念相位句，只影响旧流程。

## 校验
- text.py：3 条 0 报错 0 警告，--tempo 0，--dupes 无本批句子。
- tools/ai-tags/validate.py：3 个新 tag 文件 0 报错 0 警告；全库唯一 ERROR「local-only text IDs must match the registered production candidate families」是因为新 id 尚未登记进 production family（本轮按要求不登记 candidates/index/family），留待发布分支处理。
