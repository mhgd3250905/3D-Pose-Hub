# r2-v40：视觉审核修复（39 个动作换成片 / 封面 / 封面帧；只切 dev 与 af-plans/dev）

依据：开哥本人 2026-11-30 15:45 主聊天「同意 我授权了」—— 视觉审核通过的动作修复发 r2-v40，只切 dev 与 af-plans/dev；beta / stable 不动（仍 r2-v32）；合并、tag 仍先问。
本目录**只准备**：不上传、不切指针、不开 PR、不合并、不打 tag。渲染机按 `publish/PUBLISH-R2-V40.md`（发布）与 `publish/POINTER-R2-V40-DEV.md`（切指针）两张卡执行。

- **审核交接**：`codex/r2-v39-visual-audit` @ `c88477c2`，`docs/reviews/r2-v39-hark-handoff/`（`final-review-summary.md` 39 行、`release-checklist.md` 19 项、`release-checklist-02.md` 16 项、两份整片复核、`wall-rim-off/checklist.md`）。
  名单与每个动作要换的字段写死在 `publish/actions-r2v40.json`，人读版 `publish/FIELDS-R2-V40.md`。39 个通过配方 + 11 个附加证据在 c88477c2 的 blob SHA 与交接清单逐个相同（build 与 test 都核）。
- **基线**：线上 r2-v39（`publish/base-r2-v39/`：catalog.json 6,320,519 B `9623cbfb…`、semantic 389,838 B `562bdf67…`）；切换前指针 `publish/live-before/`（dev `d8dcc7d3…`、af-plans/dev `3fbc3fa0…`、beta = stable `ed8e6443…` r2-v32）。
- **分三类**：render 36（换 video / cover / thumbnail + 出处字段）、cover 2（h-forward-lunge、t-lsit-open-close：换 cover / thumbnail + coverFrame）、metadata 1（h-bulgarian：只 coverFrame 6→180）。
  新对象只追加：112 个 `pack/r2-v1/media/<id>/r2-v40/…` + 4 个 `pack/r2-v40/…`。其余 261 个动作（含 breaking-airflare）、语音、semantic、plans r5、af-plans-r1 逐字节不变；39 个条目与顶层换回 = r2-v39 原字节。
- **没有动作带 motionTrack**（r2-v39 里只有 breaking-airflare 有）：动作类修复只体现在新成片里。
- **候选成片在渲染机**：`F:\动作产物\r2-v40-candidates\`（首批根下 + 过头臂屈伸重渲子目录；`batch2\`；`batch2-rerender\` 两项关墙边光），build 在渲染机按文件名找、按清单 / pin 核 SHA、ffprobe / Pillow 核规格；
  同一动作有多版不同内容（预计 s-pigeon）→ 歧义停下，等 hark-sk 给 `--pick <id>=<相对目录>`。
- **自测**：`python tools/r2-v40/publish/test_publish.py`（伪造候选 + 假线上，45 项）；纯 Dart `publish/r40_catalog_check.dart` 在沙箱六版 SDK 通过；三份 flutter 预检在 SDK bc1055e8 下 `dart analyze` 无问题。

| 文件 | 作用 |
|---|---|
| `publish/actions-r2v40.json`、`publish/FIELDS-R2-V40.md` | 名单与字段表 |
| `publish/common_r2v40.py` | 常量与小工具 |
| `publish/build_r2_v40.py` | scan / build（渲染机） |
| `publish/verify_r2_v40.py` | snapshot / local / absent / online / channels |
| `publish/pointer_r2v40.py` | 切 dev → af-dev（If-Match；回滚 = r2-v39 原字节） |
| `publish/r40_preflight_test.dart`、`plans40_preflight_test.dart`、`afplans40_preflight_test.dart`、`r40_catalog_check.dart` | SDK 预检 |
| `publish/test_publish.py` | 自测 |
| `publish/PUBLISH-R2-V40.md`、`publish/POINTER-R2-V40-DEV.md` | 两张渲染机任务卡 |
