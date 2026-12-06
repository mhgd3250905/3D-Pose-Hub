> **EP.05 en v1.1 — ex3 wording + exercise pacing (2026-12-07 00:00 CST)**. ex3 → "Number three: |the dumbbell wrist lever. |Slowly press your wrist forward and down, |then lift it back up." ("Heavy end pointing forward" dropped; 4 beats like ex1/ex2). Only ex3 re-voiced (AndrewNeural +8%, tighten 0.26); other 11 lines md5 unchanged. Backups: voice/en-v1, voice/en-raw-v1, lines/en-v1.json, assets/tl-en-v1.json, en-swaps-v1.json, index-v1pre.html, README-v1pre.md, ../out/{mix,music}-en-v1.wav, ../out/en-v1.m4a.
> Picture: index.html regenerated from ../src/index.html (v2.2 sceneEx pacing: A ≈1.9–2.0 s, B cuts in on the same rest frame and starts moving 0.2 s later) + en-swaps.json (the "Heavy end forward" swap removed; hint stays "Press ↘" — "Press forward ↘" was tried and hit the head in the close-up).
> Timeline **73.567 s (2207 frames)**, mix −14.0 LUFS. ex1 34.33–40.18 (B 36.27) · ex2 40.18–46.04 (B 42.06) · **ex3 46.04–52.77 (A 46.04–48.05, B from 48.05, bottom 50.42, "Lift it back up" 50.52)** · dose 52.77–57.51 · tag 70.95–73.55.
> Check: `../out/check/contact-sheet-ep05-en-v1.1.jpg` (24 frames, times in keyframes-ep05-en-v1.1.txt). make.sh NAME → …-en-1080x1920-v1.1.

> **EN cut v1 (2026-12-06 CST)** — this folder is a copy of ../src/ (EP.05 v2.2 with the real render-machine clips; Chinese files untouched). Output: `breaking-sci-ep05-wrist-en-1080x1920-v1.mp4` (rendered on the local render machine, not in the sandbox). Script + review: `../script-en-v1-lines.md`.
> Copy: `lines/en.json` (same keys and picture-beat count per line as zh, so the A→B cut, the frame-driven down/hold/up, direction arcs and chips follow the new timeline automatically), `episode.json` (EN: title 3 Wrist Exercises, names Dumbbell Pronation / Dumbbell Supination / Dumbbell Wrist Lever in `clips.exN.name`, kit tiles `clips.exN.short`, app Wrist Trainer), on-screen strings swapped in `index.html` (`en-swaps.json`, applied with `../../media/en-tools/en_template.py` on a fresh copy of ../src/index.html).
> Voice: `voice.py en` = edge-tts en-US-AndrewNeural +4% +0Hz, per-line `rate` +8% in en.json, then `tighten.py en 0.26`, `timeline.py en` → assets/tl-en.json **74.533 s = 2236 frames**; tag silent 2.6 s. Mix ../out/mix-en.wav → ../audio/en.m4a (AAC 192k 48 kHz), −14.0 LUFS.
> Fonts: Montserrat Bold/Regular (OFL, assets/font-en-*.woff2, subset incl. ←→↘) under the WP family name; Anton unchanged. Badges: official English App Store / Google Play.
> Layout (EN only): captions one line ≤80 px or two balanced lines, above y 1520; chips/labels shrink and slide inside x 24–940; direction labels clamped inside x 24–940; front (wrist lever) hint 'Press ↘' sits top-right above the arc and fades before the 'Lift it back up' chip; setup chip START POSITION + stamp WRIST ONLY at (728, 470); side label 3/4 VIEW.
> Check: `../out/check/contact-sheet-ep05-en-v1.jpg` (24 keyframes, times in `../out/check/keyframes-ep05-en-v1.txt`). No full render in the sandbox.
> Render (local machine): `node render.mjs en <frames> range:0:2236` → encode 1080×1920 30 fps libx264 medium crf 18 bf 0 (make.sh video) → mux with `../audio/en.m4a` (copy) + `-movflags +faststart`.

> **EP.05 v2.1 + 真素材（2026-12-06 22:40 CST）**。渲染机 17 段素材已接入（3D-Pose-Hub `codex/vid-ep05-wrist` @ `fd841453` `deliver/ep05-wrist/`，sha256/720×1440/30 fps/帧数全部对上 index.json），所有「待渲染」占位已消失。口播 v11、配音、时间线 79.700 s（2391 帧）、mix 都没动。
> 素材 → `../../media/ep05-wrist/`：`*.kp.json` 改名 `*.keypoints.json`；片头 `intro-handstand-A / intro-sanjiaocheng-A / intro-thomas-A` 改名 `hook-handstand / hook-freeze / hook-flare`（index.json 的 file 已改，原名在 deliveredFile；未改动的原件 index-delivered.json）。prep_assets.py 照旧（每 2 帧取 1）。
> index.html v2.2 改动（v2.1 留档 index-v2.1pre.html / episode-v2.1pre.json / README-v2.1pre.md）：
> - 叠加点全部读 keypoints：wrist = rightWrist；head = dumbbellHeadCenter / broomHeadCenter（setup「重的一头朝上」、ex3 A「朝前」、broom-B 配重圈）；broom-slide 箭头 = rightWrist f15 → f59。episode.json anchors 清空（只作手动覆盖）。
> - `dirArrow(dir, id, pl, …)`：箭头 = 以手腕为心、穿过铃头真实轨迹（kp f15 → f75）外侧 70 px 的弧；pronation-B 铃头画面向左、supination-B 向右、wrist-lever-B 右侧不翻转往画面右下，kp 与画面已核对。前压的字放在弧中段外侧，不压铃头。
> - ex1/ex2/ex3 与 broom 的 A 全景停在起始静止帧（f8）+ 慢推镜，B 从同一静止姿势 f15 开始下 → 停 → 回（drive 不变），A/B 衔接相位连续；dose 仍是真速 2 / 0.5 / 2。
> - `edgeFaded()`：素材主体被画框截断的边（B 近景左/下、setup 推镜末段、broom-B 底）做 20 % 渐隐，不再出现画面中间的硬边。exPlace.B y 900 → 940；broom A y +45；setup「只动手腕」章移到 (820, 470) 不压头。
> 检查：`../out/check/contact-sheet-ep05-v2.2-clips.jpg`（22 帧，时间在 keyframes-ep05-v2.2-clips.txt）、`../out/check/ep05-rawclips-grid.jpg`（素材原帧 + kp 点）。沙盒不出 1080 整片、不出 540 预览（开哥 22:08）；工程已交接到 3D-Pose-Hub `video/breaking-sci` 的 `breaking-sci/ep05-wrist/`，由本机渲染机出 `breaking-sci-ep05-wrist-zh-1080x1920-v2.1.mp4`（2391 帧）。

> **EP.05 v2.1 — 动作改标准名（2026-12-06 22:10 CST）**。开哥：动作名用标准名，「往左/往右/往前」只用来解释怎么做。口播 ../script-v11.txt（v10 不动）：ex1「单头哑铃内旋」、ex2「单头哑铃外旋」、ex3「单头哑铃前压抬起」，其他句一字未改；只重配这三句（YunjianNeural +6% / −2Hz，tighten 0.26），其他句 md5 不变；旧版 voice/zh-v10、voice/zh-raw-v10（*-v10）、lines/zh-v10.json、assets/tl-zh-v10.json、../out/{mix,music}-zh-v10.wav。
> 时间线 **79.700 s（2391 帧）**，mix −14.3 LUFS（预览实测 −14.4）。「再回来/再抬回来」后 2.25 s 停留不变（MINAFTER）。画面：STEP n/3 · 标准名（episode.json `clips.exN.name`），A 段大字、kit 小窗名字同步；「往左倒 ← / 往右倒 → / 往前压 ↘」只是 dirArrow 方向提示。字体已重新子集。v2 留档 index-v2pre11.html / episode-v2pre11.json / storyboard-v2.md / README-v2.md。
> 检查：`../out/check/contact-sheet-ep05-v2.1-names.jpg`（改动段 15 帧，时间在 keyframes-ep05-v2.1-names.txt）；预览 `../out/breaking-sci-ep05-wrist-zh-540x960-preview-v2.1.mp4`（**不是 1080 成片**）。
>
> | 段 | 时段 (s) | 槽位 |
> |---|---|---|
> | hook | 0.00–5.12 | 现成 / 可选 hook-handstand·freeze·flare |
> | load | 5.12–13.19 | 现成 |
> | gap | 13.19–21.54 | frog；t-supported-db-pronation-A |
> | kit | 21.54–31.92 | 三个 B 小窗；props-stool 25.92 · table 26.49 · dumbbell 30.05 · broom 30.74 |
> | setup | 31.92–37.75 | setup-A |
> | ex1 单头哑铃内旋 | 37.75–43.92 | pronation-A → B（B 自 ≈40.0） |
> | ex2 单头哑铃外旋 | 43.92–50.08 | supination-A → B（B 自 ≈46.1） |
> | ex3 单头哑铃前压抬起 | 50.08–58.12 | wrist-lever-A → B（B 自 ≈54.2） |
> | dose | 58.12–62.90 | pronation-B |
> | broom | 62.90–69.89 | broom-pronation-A 62.90–65.64 · broom-pronation-B 65.64–67.20 · broom-slide-A 67.20–69.89 |
> | app | 69.89–73.99 | 现成 |
> | outro | 73.99–77.08 | 现成 |
> | tag | 77.08–79.70 | 现成 |
> 关键帧时间：v2 的 keyframes-ep05-v2.txt 从 37.75 s 起要顺延（ex1 +0 起、ex2 起约 +0.55、ex3 起约 +1.13、dose 起 +2.02 s）。

> **EP.05 v2 — 深色主题 + 全渲染槽位（2026-12-06 21:30 CST）**。按开哥 21:10 意见返工：不用手绘示意图，所有画面都是连续播放的渲染动画（按口播帧驱动），文字只做标题/关键词叠加；主题改回 EP.01–03 的深色（index.html 模板段整段复制自 ../../ep03-sit-fig4/src/index.html，EP.04 的米色不用）。口播/配音/时间线 77.667 s 没动。v1 占位版留档：index-v1ph.html、episode-v1ph.json、storyboard-v1ph.md、prep_assets-v1ph.py、README-v1ph.md。分镜与槽位表：storyboard.md。
> 21:30 Hark 决定：kit 段凳子+桌子从「平面」(24.0 s) 就出现；ex1/ex2 A 段保持「全景一眼→近景完整做」。渲染机已要求随素材附 keypoints（手腕、铃头），到货后直接填 anchors。
> 检查：`../out/check/contact-sheet-ep05-v2.jpg`（47 张关键帧，时间在 keyframes-ep05-v2.txt；`-guides` 版带安全区和 y600/y1270 绿线）；低清预览 `../out/breaking-sci-ep05-wrist-zh-540x960-preview-v2.mp4`（../preview.sh，**不是 1080 成片**）。
> 槽位 = `../../media/ep05-wrist/<id>.rgb-alpha.mp4`，prep_assets.py 按文件名自动读取（清单 `SLOTS`，另有其他 `*.rgb-alpha.mp4` 也会处理并提示）；缺文件 → 深色底 + 小字「待渲染：<文件名>」。
>
> ## 到货换素材 6 步（不用重配音、不用改时间线）
> 1. **取货（只读）**：从 3D-Pose-Hub `codex/vid-ep05-wrist` 的 `deliver/ep05-wrist/` 取出（`git show`/`git archive` 到临时目录，不切分支、不提交）以下文件 + `index.json`（有 keypoints 就一起取，命名 `<id>.keypoints.json`），放进 `../../media/ep05-wrist/`：
>    `t-supported-db-pronation-A/-B`、`t-supported-db-supination-A/-B`、`t-supported-db-wrist-lever-A/-B`、`props-stool`、`props-table`、`props-dumbbell`、`props-broom`、`setup-A`、`broom-pronation-A/-B`、`broom-slide-A`（都加 `.rgb-alpha.mp4`）；片头可选 `hook-handstand` / `hook-freeze` / `hook-flare`（库里的倒立/定格/Flare 3 s 循环，名字不同就改名成这三个，没有就继续用现成的 promo 循环）。
> 2. **抽查**：sha256 对 index.json、720×1440、30 fps；动作片约 165 帧（首静 0.5 / 下 2 / 停 0.5 / 回 2 / 尾静 0.5），props 约 90 帧，setup 约 120 帧。抽 0/75/150 帧拼图看 B 视角方向：pronation 铃头画面**左**倒、supination 画面**右**倒、wrist-lever 右侧水平正侧面**不翻转**，前臂朝画面右，铃头往画面**右下**压（开哥 21:14 更正）。
> 3. **prep**：`/workspace/bin/heavy -- /workspace/work/tts-venv/bin/python prep_assets.py`（打印每个槽位 box；每 2 帧取 1，`SLOTSTEP=1` 可全帧但更吃内存）。
> 4. **叠加点**：`episode.json anchors["<id>"]` 填 0..1 帧坐标（从 720 RGB 半幅量）：`wrist`（手腕圈 + 方向箭头；有 keypoints 时自动用 rightWrist/wrist）、`head`（setup「重的一头朝上」、ex3 A「朝前」箭头、broom-B 配重圈）、`handLow`/`handHigh`（broom-slide 滑动箭头）。B pronation/supination 的默认 wrist 取自 B 机位样帧，到货后重量；没填的点就不画那个叠加。
> 5. **复位**：按 box 调 `exPlace.A`（540, 930, 760）/ `exPlace.B`（540, 900, 780），让人/手在 y≈600–1270（字幕从 1272 起）；props 小窗在 sceneKit `cell()`（270 px），三个 B 小窗在 sceneKit `clipTile(…, 310)`；方向箭头在 `dirArrow()`（左/右 = 手腕上方 r300 弧；前压 = 手腕右上→右下 r260 弧）。
> 6. **自查 → 整片**：关键帧 `node render.mjs zh /tmp/kf5 $(paste -sd, ../out/check/keyframes-ep05-v2.txt) 1` + `sheet.py`（都走 heavy、一次一个）看叠加对位和字幕区；字有改动才重跑 make_font.py（tts-venv 已装 brotli）；通过后按 make.sh 出 1080 整片（每次 heavy 一段 ≤300 帧，audio 已有直接 mux）。

> **EP.05 三个手腕训练动作 — 占位版 v1ph（2026-12-06 21:10 CST）**：工程从 ../../ep04-wgs/src 复制（EP.04 文件没改）。口播 = ../script-v10.txt 一字未改（lines/zh.json 只加 `|` / `^`）。
> 配音 YunjianNeural +6% / −2Hz（所有句同一语速，没有逐句加速），tighten 0.26 → **时间线 77.667 s（2330 帧）**；片尾 tag 是无口播的静音场景（lines/zh.json `"silent": 2.6`；voice.py 跳过，timeline.py 直接排 2.6 s）。
> timeline.py 新增 `MINAFTER`：ex1/ex2 在「再回来」、ex3 在「再抬回来」后至少留 2.25 s，dose 在第一个字后至少留 4.75 s，让画面里的动作走完回正。混音 ../out/mix-zh.wav −14.2 LUFS。
> 检查：`../out/check/contact-sheet-ep05-v1ph.jpg`（52 张关键帧，时间在 keyframes-ep05-v1ph.txt）；低清预览 `../out/breaking-sci-ep05-wrist-zh-540x960-preview-placeholder.mp4`（../preview.sh 出，**不是 1080 成片**）。分镜与素材表：storyboard.md。
>
> ## 换素材 5 步（三个手腕动作 A/B 到货后；整片前不用重配音、不用改时间线）
> 1. **取货 + 抽查**：从 3D-Pose-Hub `codex/vid-ep05-wrist` 的 deliver/ep05-wrist/ 取 6 个 `{t-supported-db-pronation|t-supported-db-supination|t-supported-db-wrist-lever}-{A|B}.rgb-alpha.mp4`、`index.json`（有 keypoints 就一起取，命名 `<同名去掉 .rgb-alpha>.keypoints.json`），放进 `../../media/ep05-wrist/`。核对 index.json 的 sha256、720×1440、30 fps、约 165 帧（首静 0.5 / 下 2 / 停 0.5 / 回 2 / 尾静 0.5），抽 0 / 75 / 150 帧拼图确认 B 视角铃头方向：pronation 画面左倒、supination 画面右倒、wrist-lever 右侧正侧面往画面左下压。
> 2. **prep**：`/workspace/bin/heavy -- /workspace/work/tts-venv/bin/python prep_assets.py`。它自动发现这 6 个文件（id = 文件名去 `.rgb-alpha.mp4`，每 2 帧取 1，sha256 取自 index.json），打印每个 box，写 assets/pose/<id>/ 和 assets/kp-<id>.json。
> 3. **episode.json**：`clips.exPlaceholder` 改成 `false`（黄字占位条消失，ex1–3 / setup / dose 全部切到真素材）。没有 keypoints 的素材，在 `exAnchors["<id>"]` 填 `wrist` / `forearm` / `head` / `edge`（0..1，从第 0 帧量；setup 用 pronation-A 的 forearm/edge/head，ex3 用 wrist-lever-A 的 head）。有 keypoints 时手腕圈和方向箭头自动跟 `rightWrist`。
> 4. **复位**：按 box 调 `exPlace.A` / `exPlace.B`（现为 A {540, 930, 760}、B {540, 860, 780}；dose 用 B 的 y 830、0.9 倍），让人/手保持在 y≈600–1270（字幕区从 1272 起）；方向箭头在 index.html `dirArrow()`（左/右是手腕上方 r=300 的弧，前压是画面左下的弧），如需对准铃头再微调半径和起始角。
> 5. **自查 → 整片**：关键帧 38.4,40.5,41.2,42.8,44.5,46.6,50.4,51.5,53.0,53.6,57.0,59.5,32.4,35.8 → `node render.mjs zh /tmp/kf <times>` + `sheet.py`（都走 heavy）看箭头对准手腕、字幕区不遮挡；通过后按 make.sh 出 1080 整片（每次 heavy 一段 ≤300 帧，frames → video，最后 audio 已有、直接 mux）。字有改动才重跑 make_font.py。
>
> **占位现状**：ex1/ex2 的 B = 渲染机 B 机位样帧 `/workspace/work/ep05-wrist/bcam/{pro0,pro1,sup0,sup1}.png`（复制到 assets/bcam/，按动作进度 0→1 交叉淡化，手腕点手量 pro .49,.53→.51,.57 / sup .375,.49→.42,.47）；A 视角、setup、ex3（镜像侧面：前臂朝画面左，铃头往左下压）是 Canvas 手绘示意。
> **其他素材**：bboy 帧 = 手腕宣传片 promo（wrist-promo/repo a89c601 assets/pose：t-wall-handstand-hold r2-v20、t-flare-side-hold r2-v18、t-frog-stand r2-v24、V5 thomas flare-arm8legs-v3r3，pose.json hands = 撑地手点）；Air Flare loop q34 = 3D-Pose-Hub qa/vid-library-r1 6f55b985 deliver/r8b-airflare-loop-r9f（../../media/ep05/，sha256 b3d872b8…）；App 手部动画 promo assets/flex|ext；图标 brand/icon-1024.png = ugk-wrist origin/main AppIcon（md5 f93fedb2…）。
> make.sh：NAME breaking-sci-ep05-wrist-zh-1080x1920-v1，FRAMES_DIR /tmp/ep5-frames。music.py 场景键 demo → ex1。

> **EP.04 v1 (2026-12-02 16:40 CST)** — `../out/breaking-sci-ep04-wgs-zh-1080x1920-v1.mp4` (70.467 s, 2114 f, 1080×1920 30 fps, x264 medium crf 18, −14.1 LUFS, 269.6 MB — paper grain/dot grid makes it ~30 Mb/s).
> Wrong scene now = hark-sk r6 P4 pair, **side camera**: 3D-Pose-Hub qa/vid-library-r1 @ 1ea9520b `deliver/r6-wgs-p4/clips/` (render commit 4a3dc87) vid-c-wgs-p4-wrong-pelvis-side (cee3d386…) / vid-c-wgs-p4-right-side (ca07d48e…)
> → ../media/wgs/ (+ index-r6.json, clips-overview-r6.jpg, selfcheck-r6.json; q34 pair copied too, unused). sha256/201 f/720×1440/30 fps all match index-r6.json. prep_assets ids `wgs-wrong` / `wgs-right` (box x .053–.94 y .142–.844).
> r6 timing (clip frames, NOT r5's 360): P2 i0 | P3 i30 | P4 hold i78–123 | back to P2 i200; master 210 = **i99** (WP4). sceneWrong: beat 0 still r5 wgs-q34 at PH.P4; 对 drives i30→99 over bs1..bs1+1.1 (48.35–49.45 s), 错 drives i30→99 over bs2..bs2+1.0 (49.70–50.70 s), then both hold on i99;
> green chest arc fades in after the hold (bs1+1.1), red hip arc/spot from beat 3, chest ✗ beat 5 — all points read from keypoints at i99. **WL/WR {x 276 / 804, y 960, s 560}** (was 272/808, 960, 520) → figures y≈764–1153.
> episode.json clips.wrong/right = wgs-wrong/wgs-right, wrongPlaceholder=false (placeholder pill gone). Placeholder version kept: index-v1ph.html, episode-v1ph.json, prep_assets-v1ph.py, assets/pose-v1ph.json.
> Checks: `../out/check/contact-sheet-ep04-r6-wrong.jpg` (47.5/49.2/50.8/52.5/54.2), `../out/check/ep04-v1-frames.jpg` (2.6/14.8/41.6/49.2/52.5/69.0 from the mp4, tag present). Render script ../render-ep04-v1.sh (frames+video per 300-f part; parts 0–7, last 14 f).

> **EP.04 世界最伟大拉伸 — keyframes v1 (2026-12-02 11:40 CST)** — copied from ../../ep03-sit-fig4/src (EP.03 untouched). Built up to the keyframe contact sheet only (NO full render):
> `../out/check/contact-sheet-ep04-v1.jpg` (42 keyframes, times in `../out/check/keyframes-ep04-v1.txt`); palette samples `../out/check/sample-ep04-{hook-2.6s,cause-P4-14.8s,demo-41.6s}.png`.
> Copy = ../script-v1.2-lines.md word for word (lines/zh.json; only `|` caption cuts and `^` picture beats added, e.g. 「髋、^腿后侧、^胸椎、^肩」). Keys hook cause sell pitch demo wrong bogo dose outro tag.
> Voice YunjianNeural −2Hz, per-line rate sell/pitch/bogo/outro/tag +22 %, others +12 %; tighten 0.26 → **timeline 70.467 s (2114 f)**, tag 2.88 s; mix ../out/mix-zh.wav −14.1 LUFS.
> Clips: hark-sk r5 WGS (3D-Pose-Hub qa/vid-library-r1 7f34b72 deliver/r5-wgs, render 8b1f066) → ../media/wgs/ (sha256 checked by prep_assets.py), pose ids wgs-q34 / wgs-side, every 2nd frame;
> keypoints → assets/kp-<id>.json (0..1, indexed by SOURCE frame 0..359). index.html is frame-driven from them: `drive(t, [[time, srcFrame]…])`, `J(pl, id, f, joint)`; HEAD table = head points read off the frames.
> Phases (source frames): P1 0-15 | P2 hold 50-85 | P3 hold 108-145 | P4 hold 190-235 | P5 hold 272-305 (PH = 8/65/125/205/285). Placements Q {540,940,740} (q34), SD {540,950,800} (side).
> render.mjs: `PNG=1` writes lossless t<sec>.png stills. make.sh NAME …-ep04-wgs-zh-1080x1920-v1, FRAMES_DIR /tmp/ep4-frames.
>
> **Palette "paper & vermilion" (EP.04, all scenes + stickers):** paper `#F3ECDF` (ground, + ink dot grid 7 %), paper2 `#E9DFCC`, card white `#FBF7F0`, ink navy `#1C2233` (captions, outlines, hard sticker shadows, tag card),
> vermilion `#E8462A` (accent: hot captions, stamps 错, chips), teal `#0F8B7E` (secondary: muscles / rotation / section chips), mustard `#F2B233` (stickers, price tag, crown, hot-caption underline),
> green `#2E9D5B` (only 对 / ✓ / straight-limb guides), grey `#8C8F98` (错 desaturated, 一般拉伸). Section disc behind the figure: red hook/wrong/outro, teal cause/demo/dose, mustard sell/pitch/bogo.
> No additive glows on paper: labels use a paper outline, arrows/lines a white halo, chips/stickers solid fill + 4 px ink outline + 7 px ink offset shadow.
>
> **PLACEHOLDER — wrong scene (46.8–54.8 s)**: both split halves are wgs-q34 frame-driven 150→200 (left desaturated + red 骨盆 arc + 侧躺了 stamp, right + green chest arc + 对 stamp),
> with a small mustard-on-ink 「占位素材 · 待换 …」 pill at y 1240 while `episode.json clips.wrongPlaceholder` is true. **To swap in the pelvis-flipped wrong / correct P4 pair**:
> (1) copy both clips (720×1440 RGB-over-alpha, 30 fps, same 360-frame timing as r5 so P4 = 190-235) + keypoints.json into `../media/wgs/`, check sha256 against their index.json;
> (2) prep_assets.py: add `'wgs-wrong': ('wgs/<wrong-id>.mp4', 2, '<rev>')` and `'wgs-right': (…)` to CLIPS + SHA; run it via heavy (prints each box, writes assets/kp-wgs-wrong.json …);
>     add HEAD entries for the new ids in index.html (copy the wgs-q34 row, re-read head at f200 off a frame);
> (3) episode.json: `clips.wrong` = 'wgs-wrong', `clips.right` = 'wgs-right', `wrongPlaceholder` = false;
> (4) index.html sceneWrong: if the new box differs from r5 q34 (x .09-.91 y .053-.944), re-fit `WL` / `WR` ({x 272 / 808, y 960, s 520}) so each figure stays y≈700–1190; the frame drive
>     `[[bs1,150],[bs1+1.1,200]]` assumes the flip happens within 150-200 — retime if the wrong clip flips later; overlays read keypoints (chest/hips) so they follow automatically;
> (5) no voice/timeline change; make_font.py only if text changed; keyframes 47.5,49.2,50.8,52.5,54.2 → sheet.py, then the full render (≤300 frames per heavy run).

> **EP.03 v1 (2026-12-01 16:57 CST)** — ../out/breaking-sci-ep03-sit-fig4-zh-1080x1920-v1.mp4 (84.67 s, 2540 f, -14.1 LUFS, 79.3 MB). wrong/right = hark-sk r4 vid-b-sit-fig4-wrong/right-side (afa1ac9) frame-driven via leanF (upright 6 -> hold 30), WL/WR s 560 y 975, WPL/WPR points; placeholder version kept *-v1ph.*. music.py ex1->demo (backup music-v1ex1.py). Checks: out/check/contact-sheet-ep03-r4-wrong.jpg, ep03-v1-frames.jpg.

> **EP.03 sit-fig4 v1 keyframes (2026-12-01 14:30 CST)** — picture built up to the keyframe contact sheet only (no full render, no audio mix, no Feishu):
> `../out/check/contact-sheet-ep03-v1.jpg` (34 keyframes, times in `../out/check/keyframes-ep03-v1.txt`). Copy/voice/timeline untouched (lines/zh.json, voice/zh, assets/tl-zh.json 84.37 s).
> Media in `../media` (sha256 checked by prep_assets.py): o-seated-fig4 r2-v24 (media.uuugk.win pack r2-v1); hark-sk r2 clips from 3D-Pose-Hub 19a84a6
> `deliver/r2/clips/` → `../media/hark-r2/` (vid-b-sit-slouch-wrong-side, vid-a-desk-standupback-q34, vid-c-stretch-yawn-q34 + keypoints/index.json);
> Air Flare = Pose-Hub breaking-airflare r7 (airflare/r7/dist, anim f150–350 step 8, `airflare/r7/shot.mjs` 900², keyed by `key_airflare.py` → `../media/airflare/breaking-airflare-r7.rgb-alpha.mp4`);
> Thomas = EP.01 V5 loop (wrist bboy promo frames, as before). episode.json `clips` maps scene roles → pose ids. make.sh NAME …-ep03-sit-fig4-zh-1080x1920-v1, FRAMES_DIR /tmp/ep3-frames.
> make_font.py: Anton subset now also has ¥. EPISODE block = sceneHook / Cause / Chain / Joke / Sell / Pitch / Demo / Wrong / Bogo / Dose / Outro (+ template Tag; exercises {} so no template exercise card).
>
> **PLACEHOLDER — wrong scene (58.6–66.7 s)**: both split halves are o-seated-fig4 (left desaturated + red curved-spine overlay + 不算 stamp, right + straight green spine + 正品 stamp),
> plus a small yellow 「占位素材 · 待换 …」 line at y 1262 while `episode.json clips.wrongPlaceholder` is true. **To swap in the hark-sk seated fig4 弓背/挺背 side pair**:
> (1) copy the two clips (720×1440 RGB-over-alpha, 30 fps) + keypoints into `../media/hark-r2/`, check sha256 against their index.json;
> (2) prep_assets.py: add e.g. `'fig4-wrong': ('hark-r2/<wrong-id>.mp4', 3, '<rev>')`, `'fig4-right': (…)` to CLIPS and their sha256 to SHA; run it via heavy (prints each box);
> (3) episode.json: `clips.wrong` / `clips.right` = those ids, `wrongPlaceholder` = false;
> (4) index.html sceneWrong: re-fit `WL` / `WR` ({x 285 / 795, y 985, s 480}, set for the 3/4 fig4 box y .069–.928) so each figure sits within y≈740–1190 (stamps at y 640, labels 弓背 (150, 850), 拉到：腰 / 胸口往前 at y 1225),
> and re-read `WP` (neck / pelvis / bow / chest / head / waist / glute, 0..1 frame points) off the new side frames — the keypoints.json shoulder/hip give neck/pelvis; if the clips show the bent/straight back clearly, the spine overlays can be thinned or dropped;
> (5) no voice/timeline change; re-run make_font.py only if text changed; keyframes 59.2,61.6,64.0,65.2,66.4 → sheet.py, then the full render (≤300 frames per heavy run).

> **EP.03 sit-fig4 (2026-12-01 14:10 CST)** — copied from ../../ep02-active-hip/src. Copy = ../script-v2.1-lines.md (approved 14:03). Voice YunjianNeural, per-line rate: joke/sell/pitch/bogo/outro +22%, others +12%, tag +22%; tighten 0.26 → timeline 84.37 s. r6 (+6%) voice kept in voice/zh-r6. Trimmed-copy trial in void/. Storyboard ../storyboard.md. Waiting on hark-sk seated fig4 wrong/right side pair before full render. index.html/episode.json still EP.02 content — EPISODE block to rewrite.

> **EP.02 v3 (2026-12-01 11:15 CST)** — `../out/breaking-sci-ep02-active-hip-zh-1080x1920-v3.mp4` (86.93 s, 2608 f, 1080×1920 30 fps, x264 medium crf 18,
> −14.2 LUFS, 68.3 MB, tag 2.88 s). Passive clip = **5E** (media/ep02-new/5E.mp4; prep box [0.0672, 0.2531, 0.9297, 0.7422], same footprint as 5A), so the v2 5A spots are back:
> sceneBridge beat 4-5 drawImg(540, 960, 860); sceneMyth M0X/M0Y/M0S 540/930/900, arrows x 400/540/680 y 650→760 (bob 14), chip 体重 + 地面 y 1215 size 46;
> split MLY/MLS 960/480; sceneTurn beat 0-1 drawImg(540, 980, 820). Figure on screen ≈ y 708–1148 (full) / 841–1076 (split). 5D kept on disk (CLIPS) but unused.
> Checks: `../out/check/contact-sheet-ep02-v3.jpg` (keyframes), `../out/check/ep02-v3-frames.jpg` (6 frames from the mp4). v3 audio/voice/timeline unchanged.

> **EP.02 v3 — PAUSED before final render (2026-12-01 10:50 CST)**: 开哥 rejected 5D; a new passive clip **5E** (hands on the floor in front, legs wide to the sides, hips sinking but not reaching the floor) is coming.
> Done: study removed (lines/zh.json 10 lines, voice files renumbered 04-turn … 09-tag, episode.json `study` dropped, sceneStudy deleted); myth 趴在地上→撑在地上, re-voiced myth only (voice_some.py + tighten 0.26, all other wavs byte-identical to v2);
> timeline 86.933 s (2608 f); font re-subset; audio mixed (out/mix-zh.wav −14.1 LUFS; v2 mix kept as mix-zh-v2.wav). make.sh NAME → …-v3. 5D is wired in as a placeholder (prep_assets CLIPS/NEW, episode.json clips.passive = "5D").
> v2 backups: *-v2.* (episode, index, lines, tl, timeline, make, prep_assets), voice/zh-v2, voice/zh-raw-v2.
> **To switch to 5E**: (1) drop media/ep02-new/5E.mp4 (720×1440 RGB-over-alpha, 30 fps); (2) prep_assets.py: add '5E' to CLIPS and NEW, run it via heavy (prints the 5E box);
> (3) episode.json clips.passive = "5E"; (4) index.html, re-frame the passive clip at these spots (5D values now → v2 5A values are the likely start, since 5E is wide like 5A):
> sceneBridge beat 4-5 drawImg(…540, 1010, 600) [v2: 960, 860]; sceneMyth `M0X/M0Y/M0S` = 540/1050/540 [v2: 540/930/900], press arrows x [450,540,630] y 720→800 + chip '体重 + 地面' y 645
> [v2: x 400/540/680 y 650→760, chip y 1215] — aim the arrows at 5E's hips; split `MLY/MLS` = 975/460 [v2: MY 960 / MS 480]; sceneTurn beat 0-1 drawImg(…540, 960, 720) [v2: 980, 820].
> Keep the figure between ~y 600 and ~1270 (caption band starts ~1272). (5) No voice/timeline/font/audio re-run needed. Then keyframes → sheet.py out/check/contact-sheet-ep02-v3.jpg, frames 0–2608 in 450-frame chunks, video parts, mux.

> **EP.02 v2 (2026-12-01 CST)** — `../out/breaking-sci-ep02-active-hip-zh-1080x1920-v2.mp4` (99.47 s, 2984 f, 1080×1920 30 fps, x264 medium crf 18,
> −14.2 LUFS / −1.6 dBFS peak, 76.2 MB). Checks: `../out/check/contact-sheet-ep02-v2.jpg`, `../out/check/final-ep02-v2-strip.jpg`.
> Copy = ../script-v6.1-lines.md (lines/zh.json), voice unchanged (tighten 0.26). timeline.py: LEAD hook .4 / ex1 .5 / tag .05, default .08; TAIL cause .2, ex* .25, outro .2, tag .12, default .15.
> Clips: 5A / 5B from ../media/ep02-new (prep_assets NEW set), t-supine-straddle-open-close, s-frog, t-seated-straddle-lifts. episode.json: title 天天开胯，托马斯腿还是打不开？,
> section 练主动柔韧性, ex2 = 5B (scale .86, dy 55; sceneExercise reads ex.scale / ex.dy). EPISODE block rewritten (hook/bridge/myth split/cause 3 beats/study/turn). v1 backups: *-v1.*.

> **EP.02 active-hip v1 (2026-12-01 CST)** — copied from ../../flare-hip/src (EP.01 untouched). Output `../out/breaking-sci-ep02-active-hip-zh-1080x1920-v1.mp4`
> (84.37 s, 2531 f, 1080×1920 30 fps, −14.1 LUFS / −1.8 dBTP, 66.4 MB, x264 preset fast). Checks: `../out/check/contact-sheet-ep02.jpg`, `../out/check/final-ep02-strip.jpg`.
> Copy = ../script-v1-lines.md word for word (lines/zh.json, keys hook bridge myth cause study turn ex1 ex2 ex3 outro tag). Voice/tighten unchanged (YunjianNeural +6% −2Hz, tag +22%, cap 0.26).
> Clips (Pose-Hub r2-v40 pack, ../media + ../list.txt, sha256 checked): t-standing-straddle-hands-floor r2-v27 + n-half-split r2-v40 (被动), t-supine-straddle-open-close r2-v24 (主动),
> s-frog r2-v23, n-straddle-fold r2-v40, t-seated-straddle-lifts r2-v25 (played at 0.5×). V5 thomas loop + thomas-tuck slot (hook). sit-* slots removed.
> EPISODE block rewritten: sceneHook / Bridge / Myth / Cause (V5 frame 60 + bars) / Study (info card, Wyon 等, 2013) / Turn / Outro. Template: counter STEP n/3, per-exercise tip/tipBeat/speed, CJK dose word.
> Default NAME / frames dir in make.sh now ep02 (/tmp/ep2-frames).

> **v3.1 rendered (2026-11-30 23:30 CST)**: `../out/breaking-sci-ep01-flare-hip-zh-1080x1920-v3.1.mp4` (79.37 s, 2381 f, 1080×1920 30 fps,
> −14.3 LUFS / −1.8 dBTP, 61.6 MB). v3 mp4 kept. Checks: `../out/check/contact-sheet-v31.jpg`, `../out/check/final-v31-strip.jpg`.
> Narration = script-v3.1-lines.md: only hook + effect changed (audience = can't find the waist yet / 塌腰缩腰). Re-voiced just those two with
> `voice_some.py zh hook effect` (writes voice/zh-raw/, then tighten.py zh 0.26; other wavs byte-identical to v3).
> Hook beats: 0 练托马斯总找不到腰 (chip 找不到腰？) 1 使不上劲 2 转起来费劲 (V5 loop slowed .55→.32 + desat .3) 3 很多人以为 4 腰没劲？ 5 不一定.
> Effect beats: 0 带着 1 找不到发力点 2 前面拽着 3 后面顶不上 4 塌腰 (freeze HIPF + hipMark) 5 把下半身缩起来 (thomas-tuck slot, chip 塌腰 · 缩起来)
> 6 转不动 · 吃力 7 = 找不到腰. Removed: 髋掉了 (hook + effect), 后半圈 sweep/chip, 后半圈缩起来, 腿打不开, PAUSE. HOT caption regex: 后半圈 → 塌腰.
> v3 backups: `lines/zh-v3.json`, `voice/zh-v3/`, `voice/zh-raw-v3/`, `assets/tl-zh-v3.json`, `index-v3.html`, `episode-v3.json`, `timeline-v3.py`, `../out/{mix,music}-zh-v3.wav`.
> Mux with `NAME=breaking-sci-ep01-flare-hip-zh-1080x1920-v3.1 ./make.sh zh mux`.
> **v3 rendered (2026-11-30 23:02 CST)**: `../out/breaking-sci-ep01-flare-hip-zh-1080x1920-v3.mp4` (78.70 s, 2361 f, 1080×1920 30 fps,
> −14.3 LUFS / −0.7 dBTP, 61.5 MB). v1 mp4 kept. Checks: `../out/check/contact-sheet-v3-final.jpg`, `../out/check/final-v3-strip.jpg`.
> Narration = script-v3-lines.md (11 lines, same keys). Voice YunjianNeural +6% −2Hz, tag +22%. Timeline **78.70 s (2361 frames)**.
> v3 slots filled from slots-src/ (sit-work 0–119 = 4 s seamless window; sit-phone full 8 s; sit-stand 32–160 → 39 f ≈1.3 s with per-frame
> hip/glute `track` from EP01-hip-glute-tracking.json; thomas-tuck 36–54 slowed 2× and held on 54, `zoom` 1.105 to match V5 assets framing).
> slots.py now reads `range` / `out` / `zoom` / `track` from slots-src/<name>.json (sources untouched); index.html sceneCause follows `track`.
> v3 copy markup: `|` = caption cut (and a picture beat), `^` = picture beat with no caption cut (timeline.py / voice.py).
> Bridge/cause/effect beat indices in index.html re-numbered for v3 (sit-stand on cause beat 8 「这就是常说的」, thomas-tuck on effect beat 5 「把下半身缩起来」).
> v2 backups: `lines/zh-v2.json`, `voice/zh-v2/`, `voice/zh-raw-v2/`, `assets/tl-zh-v2.json`, `index-v2.html`, `episode-v2.json`, `timeline-v2.py`, `voice-v2.py`.
> v1 backups: `lines/zh-v1.json`, `voice/zh-v1/`, `assets/tl-zh-v1.json`, `index-v1.html`, `episode-v1.json`, `timeline-v1.py`.

v1 output: `../out/breaking-sci-ep01-flare-hip-zh-1080x1920.mp4` (70.63 s, 2119 frames, H.264 High yuv420p no B-frames,
AAC 48 kHz 192 kb/s, −14.3 LUFS / −1.5 dBFS peak). Check sheet: `../out/check/contact-sheet.jpg`.
Built from the wrist b-boy promo pipeline (wrist-promo/repo/promo/2026-11-30-shorts/bboy, copied, not modified).

## Series template vs. episode
- **Fixed every episode (TEMPLATE block in index.html)**: viewfinder header (`BREAKING 科普` + `EP.xx` + timecode +
  episode title strip), big centred captions = narration text, Pose-Hub clip player, generic exercise card
  (section card STEP n on a section's first line → clip, name, n/N, dose ring top-left, tip pill), ≤3 s app tag
  (icon, 托马斯训练助手 / FlareLab, official zh App Store + Google Play badges), grain/scanline finish, score + mix.
- **Per episode**: `lines/zh.json` (narration, `|` = caption cut), `episode.json` (title, ep no., sections, exercises,
  app/badges), the EPISODE block in index.html (hook / bridge / cause / outro scenes) and LEAD/TAIL in timeline.py.
  A new episode with the same shape only needs new lines + episode.json + its own hook/cause scenes.

## Build (each step via /workspace/bin/heavy, one at a time)
```
PY=/workspace/work/tts-venv/bin/python            # has numpy/PIL/soundfile (system python lost numpy)
$PY prep_assets.py                                 # clips -> assets/pose/*, thomas frames, icon, badges
PYTHONPATH=/workspace/work/pylib python3 make_font.py /workspace/work/hiplab/assets/fonts/NotoSansSC.ttf /opt/deckbuild/fonts/Anton-Regular.ttf
PYTHONPATH=/workspace/work/pylib env -u HTTPS_PROXY python3 voice.py zh   # edge-tts zh-CN-YunjianNeural +6% −2Hz (tag line +22%)
$PY tighten.py zh 0.26                             # v2: caps comma pauses at 0.26 s (voice untouched); raw TTS -> voice/zh-raw/, tightened wav -> voice/zh/
$PY slots.py                                       # v2: replaceable footage slots (see "Slots"); no sources = placeholders
./make.sh zh timeline
./make.sh zh frames 0 450 ; ./make.sh zh frames 450 900 ; …   # resumable; exit 2 = a frame hung -> rerun same range
./make.sh zh audio
./make.sh zh video 0 0 450 ; ./make.sh zh video 1 450 900 ; … # raw .h264 parts, frame count checked
./make.sh zh mux
```
Preview one frame: serve this folder, open `index.html?t=25.8&guides=1` (guides also outline each slot and say whether it is still a placeholder).
Keyframes only: `node render.mjs zh /tmp/fh-kf 5.6,11,20,28.2,43,46.5,70,85` then `$PY sheet.py /tmp/fh-kf ../out/check/x.jpg <same times>`.
After changing any copy (lines/*.json, episode.json, text in index.html) re-run make_font.py — the font is subset, missing glyphs render blank.

## Slots (replaceable 3D footage, v2)
Put a source in `src/slots-src/`, run `$PY slots.py` (via heavy), then re-render. Nothing else changes; delete the source and
re-run slots.py to get the placeholder back. Each source is ONE of:
- `slots-src/<name>.mp4` — **720×1440, 30 fps, top 720×720 = RGB, bottom 720×720 = alpha** (white = opaque), Pose-Hub rgb-alpha style; or
- `slots-src/<name>/*.png` — **RGBA PNG sequence, square (720×720), 30 fps**, sorted by filename.
Optional `slots-src/<name>.json`: `{"loop": true|false, "anchors": {...}}` (0..1 coords within the square frame).
slots.py keeps every 2nd frame (15 fps) at 640 px → `assets/slots/<name>/NNN.webp` + `assets/slots.json`.
Camera: side view, figure faces screen-right, whole body inside the square with ~8 % margin, transparent background, no floor/shadow plate.

| slot | scene / when | content | length & playback | anchors (optional) | placeholder now |
|---|---|---|---|---|---|
| `sit-work` | bridge, 兄弟们 … 上班坐着 (≈6.2–9.6 s) | sitting on an office chair working at a desk/laptop | 2–4 s seamless loop | – | drawn seated mannequin |
| `sit-phone` | bridge, 休息坐着 (≈9.6–10.5 s) and 打游戏 if no sit-game | seated, head down on phone | 2–4 s loop | – | same mannequin |
| `sit-game` | bridge, 打游戏还是坐着 + 久坐 注意 (≈10.5–12.4 s) | seated gaming (optional; falls back to sit-phone) | 2–4 s loop | – | same mannequin |
| `sit-stand` | cause, whole line (≈12.4–24.8 s): frame 0 held while seated (髋屈肌/臀部 overlays), plays from 「这就是常说的」 (≈21.7 s) | seated on a chair → stands up, ends standing still | 1–1.5 s, once, holds last frame | `{"sit":{"hipf":[x,y],"glute":[x,y]},"stand":{...}}` = front-of-hip and glute points on first/last frame (defaults sit hipf .56,.52 glute .40,.62 / stand hipf .55,.48 glute .44,.50) | drawn mannequin sit→stand |
| `thomas-tuck` | effect, from 「把下半身缩起来」 to end (≈31.2–37.9 s) | Thomas back half done WRONG: lower body tucks in, hips sag, legs don't open — same camera/scale as V5 thomas loop | 1–2 s, once, holds last frame | `{"hip":[x,y],"legs":[x,y]}` (defaults hip .47,.585 / legs .80,.30, same as V5 frame 40) | (v3.1) slot present; without it, freeze of V5 frame 40 + labels 塌腰 · 缩起来 / 转不动 · 吃力 + 「示意」 |
Times are for the current timeline; they move if the narration changes (scenes read assets/tl-zh.json).

## Sources
- Exercise clips: Pose-Hub rgb-alpha mp4 (/workspace/work/breaking-sci/media, revisions in breaking-sci/list.txt:
  s-kneel-hipflex r2-v23, s-pigeon r2-v23, n-straddle-fold r2-v23, glute-max-A r2-v18, erectors-A r2-v18), every 3rd frame (10 fps loop).
- Thomas: V5 thomas render (3D-Pose-Hub tools/v5/runtime/thomas.html, flare-arm8legs-v3r3; 81 frames, one rotation),
  the same matted frames the wrist b-boy promo used. Hook "髋掉了" = freeze on frame 40 of that real loop + annotation.
- App icon: 3D-Body branch store/screens-1.0.15 (8f82b19) `app/ios/.../AppIcon-1024.png`.
- Badges: official zh-cn App Store / Google Play SVGs served by https://flare.uuugk.win/img/.
- Cause diagram: drawn mannequin (no anatomy render). Music: original, synthesised (music.py).
- Voice: edge-tts (unofficial endpoint, commercial licence unclear — regenerate with Azure TTS, same voice, before paid use).
