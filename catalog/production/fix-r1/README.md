# fix-r1 · audit-r1 遗留问题修复（qua，2026-12-05）

分支 `qua/fix-r1`（从 `release/fitness-r1-audit @470f9787` 开）。只改文本、标签、spec/配方；不出包、不上传、不切指针、不合 main。渲染清单见 `tools/audit-r1/fix-r1/render-queue.md`。所有配方 `reviewed/userAccepted/releaseEligible=false`。

## s-9090（第 1 项）
- 启用 audit-r1 新稿「90/90 坐姿拉胯 / 90/90 Hip Stretch」（静态计时，每侧 2×30 秒），文字与原 `tools/audit-r1/next-batch/` 存稿相同（存稿已删，挪到正式位置）。
- 画面用 s-9090-r4 这条动作：配方 `recipes/s-9090.json` 指向 `s-9090-r7.js`。r7 是 r4 的直系修复版（手指穿大腿 31.7 mm、前臂扭转、ROM、左腕抖动），动作、时序、机位与 r4 相同，渲在 armfix-r2 上；直接渲 r4 会带回这些已修的问题。不再用换髋版 lfx1/wu1。
- 包内仍沿用 r2-v44 记录（`build_rc.py` 的 `ROLLBACK_V44` 未动），等渲染回执到了再一起换文本、语音和成片。audit-r1 为新稿录的 10 句语音在 `/workspace/work/audit-r1-voice/s-9090/`。
