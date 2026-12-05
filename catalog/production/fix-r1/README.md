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

## h-pistol-box-squat spec（第 3 项）
- 依据：fitness-meta-r1 文本审核记录（v3-text review r3「不照动画 5 s 里椅面停 1 s；轻点 <0.8 s 用 rep_updown」「hip-abductors 由主动肌移到协同」）。
- 新 spec `h-pistol-box-squat-r3.js`（r2 不动），配方 `recipes/h-pistol-box-squat.json`：一下 5 s（下 3 / 坐停 1 / 起 1）→ 4.5 s（下 2.5 / 轻点 0.5 / 起 1.5），与文本「轻点椅面就起、别坐实」和 voiceGuide repSeconds 4.5 一致；每个深度的姿势不变。高亮去掉髋外展肌，留股四头 + 臀大肌（右侧）。机位 at、stillAt 移到新最低点 2.75 s。
- v3-text sources、ai-tags source.spec 指向 r3（文字未改）。V5 预览 5 帧：最低点大腿离椅面 0.3 mm（轻点到位），自穿模最大 4.7 mm（shinR|thighL，与 r2 同姿势），无穿地。2 号机 12-04 交的 150 帧 r2 成片作废，需按 r3 重渲。

## 两对疑似重复（第 4 项）
**obliques-B vs h-band-pallof：同一个动作。**
- 画面：`obliques-B-r2.js` 直接 `import` `h-band-pallof-r2.js` 整套设置（双拳叠握同一个 D 把手、推出终点、时序、弹力带立柱），只换 id 和机位方向；之后 lfx1（V5 握拳）、lfx2（腕偏 ≤18°，逐帧手指偏移表）两边逐字相同。逐关键帧一致。
- 文字：同名「弹力带抗旋转推」，口令（推直、别被拽转、停 2 秒收回）、剂量 3×10 休 45、肌群 obliques+abs 都一样；只有英文名不同（Banded Pallof Press / Band Anti-Rotation Press）。
- 处理：两条都在 r2-v44 已发布，不删。h-band-pallof 后加（spec 2026-10-18；obliques-B 2026-10-09），`tools/audit-r1/build_rc.py` 新增 `HIDE_FROM_APP`，下次出包时 h-band-pallof `availableForApp/availableForTraining=false`，report.json 记 `hiddenFromApp`。文字未改。**待开哥最终确认**（也可反过来留 h-band-pallof；注意 HipLab 目前不按 availableForApp 过滤）。

**h-standing-trunk-rotation vs h-horse-stance-twist-reach：不同动作，两条都留，后者改名。**
- 画面（逐帧 spec）：站姿条两脚踝间距 0.33 m、膝 168°（微屈）、转 45°、一侧 5 s（转 1.75 / 停 1 / 回 2）；马步条踝距 0.66 m、膝 118°（蹲住）、脚尖外展 14°、转 35°、一侧 5.33 s（静 0.4 / 转 1.5 / 停 1 / 回 1.5）。都是双臂前平举、胯不动转胸口。
- 文字：站姿条是灵活性（松上背，难度 1，2×每侧 8）；马步条是力量（腰侧 + 大腿，难度 2，3×每侧 8，协同含内收肌、臀）。
- 处理：马步条改名「马步前平举转体 / Horse Stance Twist Reach」→「**马步平举转体 / Horse Stance Trunk Rotation**」（动作里没有往前够，中英对齐；与「站姿平举转体 / Standing Trunk Rotation」同一套叫法）。v3-text、配方、family、spec 名同步；站姿条原 flag 清掉并写结论。名称语音 zh/en 两句已按新名重录（voice_fill，technical-passed），包目录 `/workspace/work/meta-r1-out/packages/h-horse-stance-twist-reach/` 已换，旧的移到 `meta-r1-out/removed/h-horse-stance-twist-reach.pre-fix-r1/`。id 不变。

## h-supported-dumbbell-wrist-ulnar-deviation WARN（第 5 项）
- ai-tags 加替代器械 `substitutes: [{for: dumbbell, use: [water-bottle], loadNote: lighter}]`（词表已有 water-bottle，默认场景含 home），对应 audit-r1 已定的「加水瓶替代」，文本注意事项本来就写了「换轻的哑铃或握水瓶」。场景仍只标 home，不改文字、不改中英文名。`validate.py --strict` WARN 1→0。
- 注：第 5 项的 ai-tags 改动随第 4 项提交（29ba9eb6）一起进了分支，第 5 项提交只补了这段说明。

## 54 条可渲核对 + 渲染清单（第 6 项）
- 54 条全部有配方、spec 文件在、配方 `specSha256Lf` 与 r2 依赖 sha 全部对得上；Node 直接导入 spec，时间轴 11 点采样无 NaN，54/54 可加载。双配方的 22 条 t-* 取 extra-* 版（v3-text sources 指的版本）。
- 配方标 `design-only` 的 4 条（h-self-resisted-row、t-crab-reach、t-plyo-pushup、t-spanish-squat）和没有 adaptation 字段的 n-passive-middle-split 另跑了 V5 求解 + 4 帧低清预览：0 穿地、无求解告警、姿势正常。没有不能渲的。
- 渲染清单 `tools/audit-r1/fix-r1/render-queue.md`，共 161 条：Hark 线 43 → meta-r1 59 补标准格式 → 第 1–3 项 3 条 → 54 条 + anti/fix-r1 的 h-sphinx、h-frog-rock。

## 校验（本分支）
- `python3 tools/action-package-v3/text.py`：446 条 0 失败 0 警告（weakWords 1，同改前）；`--tempo` 0。
- `python3 tools/ai-tags/validate.py --strict`：497/497，0 ERROR，0 WARN（原 1 条已清）。
- `python3 tools/audit-r1/check_rc.py --pack /workspace/work/pack-r1-audit-rc`：0 错 0 警告（候选包没重出，校验的是原候选包）。
