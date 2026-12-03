> **EN cut v1 (2026-12-03)** — this folder is a copy of ../src/ (Chinese files untouched). Output: `../out/breaking-sci-ep01-flare-hip-en-1080x1920-v1.mp4`. Script + review: `../script-en-v1-lines.md`.
> Copy: `lines/en.json` (same keys and picture-beat count per line as zh), `episode.json` (EN), on-screen strings swapped in `index.html` (list in `en-swaps.json`).
> Voice: `voice.py en` = edge-tts en-US-AndrewNeural +4% +0Hz (per-line `rate` in en.json), then `tighten.py en 0.26`, `timeline.py en` → assets/tl-en.json; index.html reads tl-<lang>.json from ?lang= (render.mjs passes it).
> Fonts: Montserrat Bold/Regular (OFL, assets/font-en-*.woff2) under the WP family name; Anton unchanged. Badges: official English App Store / Google Play (flare.uuugk.win/img/*-en.svg).
> Layout (EN only): captions one line ≤80 px or two balanced lines, kept above y 1500; chips/labels shrink and slide inside x 24–940; app-tag credit at y 1262 (under the badges).
> Build: `../../media/en-tools/run-full.sh $PWD /tmp/<frames> <NAME>` (heavy, 300-frame parts), checks `../../media/en-tools/verify.sh <episode dir> <NAME>`; tail-only re-render: `tailfix.sh`.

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
