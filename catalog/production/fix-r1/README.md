# fix-r1 · audit-r1 遗留问题修复（qua，2026-12-05）

分支 `qua/fix-r1`（从 `release/fitness-r1-audit @470f9787` 开）。只改文本、标签、spec/配方；不出包、不上传、不切指针、不合 main。渲染清单见 `tools/audit-r1/fix-r1/render-queue.md`。所有配方 `reviewed/userAccepted/releaseEligible=false`。

## s-9090（第 1 项）
- 启用 audit-r1 新稿「90/90 坐姿拉胯 / 90/90 Hip Stretch」（静态计时，每侧 2×30 秒），文字与原 `tools/audit-r1/next-batch/` 存稿相同（存稿已删，挪到正式位置）。
- 画面用 s-9090-r4 这条动作：配方 `recipes/s-9090.json` 指向 `s-9090-r7.js`。r7 是 r4 的直系修复版（手指穿大腿 31.7 mm、前臂扭转、ROM、左腕抖动），动作、时序、机位与 r4 相同，渲在 armfix-r2 上；直接渲 r4 会带回这些已修的问题。不再用换髋版 lfx1/wu1。
- 包内仍沿用 r2-v44 记录（`build_rc.py` 的 `ROLLBACK_V44` 未动），等渲染回执到了再一起换文本、语音和成片。audit-r1 为新稿录的 10 句语音在 `/workspace/work/audit-r1-voice/s-9090/`。

## h-short-side-plank 高亮（第 2 项）
- 新 spec `h-short-side-plank-hl1.js`（基于 r2-v44 渲染用的 lfx1，原文件不动），配方 `recipes/h-short-side-plank.json`。
- lfx1 只亮左侧腹斜肌；这个姿势左侧是贴地的一侧（左小臂、左膝撑地），正面机位下亮的是腰下沿，几乎看不到（audit-r1 flag）。改为腹斜肌 + 腹直肌、两侧都亮，与文本 activeMuscles（obliques、abs）一致。姿势、支撑、8 秒保持、机位不变。
- 沙盒核对：drill-anim 旧 toon 页同一帧（f120）新旧对比，新版侧腰和腹部高亮清楚可见；V5 预览（check.mjs）姿势正常（左肘 82°、左小臂贴地 0.1 mm），但 V5 预览和 r2-v44 成片本身都不画肌肉高亮，最终效果以渲染机为准。
