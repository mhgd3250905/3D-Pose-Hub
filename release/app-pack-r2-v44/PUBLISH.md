# r2-v44 发布卡

r2-v44 已上线 dev、beta、stable。公开目录收录 340 项，含 339 项训练动作和 1 项 Air Flare 展示。中文名更新为「手腕哑铃下摆」，动作 ID 为 `h-supported-dumbbell-wrist-ulnar-deviation`，英文名沿用 `Supported Offset-Dumbbell Wrist Ulnar Deviation`。仅该动作的中文 `name` 语音重新合成，其余 9 条语音、成片及共享语音沿用前版。

改名提交为 `059a9ec9e4069cc492cccbae346dd4d59ec1971b`。目录 7,233,960 字节，SHA-256 为 `aebb8ff664054fe9e0247d76cdb070ab7dcfa9866be0f8be6b1bb843284a8317`。[公开目录](https://media.uuugk.win/pack/r2-v44/catalog.json) · [发布回执](publication.json)

## 语音与人工试听

`voice.py` 沿用 r2-v43 的流程，调用一次 Edge TTS，使用 `zh-CN-XiaoxiaoNeural`、速率 `+6%`。新音频 1.300 秒、11,818 字节，响度 -16.0 LUFS，真峰值 -2.5 dBTP。音频 SHA-256 为 `f229607736688450246c70d557a542638c4e92901729de25f0199118164c999a`。[语音回执](voice-receipts.json)

本机 Whisper `large-v3-turbo` 原始转写为「手外哑铃下摆」，`small` 原始转写为「手外啞鈴下擺。」。2026-12-03 18:43:38（UTC+08:00），开哥在飞书原话题试听同一 SHA-256 的成品，确认读音为「手腕哑铃下摆」，认定「手外」为 ASR 误识别。r2-v43 另外 11 条抽检疑点人工试听通过。[原始 ASR 记录](voice-evidence/blocked-voice-receipt.json) · [r2-v43 人工试听登记](../app-pack-r2-v43/PUBLISH.md#人工试听登记)

## 对象与渠道

R2 追加 5 个对象，共 7,692,397 字节。认证与匿名回读覆盖全部 5 个计划对象，共 7,692,397 字节。对象包括 1 条中文语音和 4 份目录及回执 JSON。各普通渠道先通过候选指针 SDK 1.0.3 预检，再依次切换、回读并通过线上 SDK 验证。SDK 0.8.0 和 1.0.3 的本地预检均已通过。[上传回执](upload-receipts.json) · [匿名回读](verify-public.json)

| 渠道 | r2-v43 → r2-v44（UTC+08:00） | SDK 1.0.3 候选 | SDK 1.0.3 线上 |
| --- | --- | --- | --- |
| dev | 2026-12-03T18:47:36+08:00 | 通过 | 通过 |
| beta | 2026-12-03T18:48:17+08:00 | 通过 | 通过 |
| stable | 2026-12-03T18:49:03+08:00 | 通过 | 通过 |
