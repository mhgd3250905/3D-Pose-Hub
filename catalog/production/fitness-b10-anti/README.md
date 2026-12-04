# fitness-b10-anti

- Branch: `antigravity/fitness-b10-anti` (base `9f22b1329bf7c11a153e211443f6747b6356f40e`)
- Model: `training-human-v3-armfix` / `0.1.0-r2` (V5 `coach-v3r3-wristfix` sandbox 4 phases x 4 views sheets only; no mp4).
- All 6 bilingual action texts pass `python tools/action-package-v3/text.py --ids h-db-floor-skull-crusher,h-plank-shoulder-tap,h-db-reverse-lunge,h-db-single-leg-rdl,h-chair-seated-db-shoulder-press,h-supine-scissor-kick --tempo` (`checked: 6, failed: 0, warnings: 0, tempoHits: 0`).
- All 6 recipes pass `python tools/fitness-b10-anti/gen-recipes.py --check`.

## Verified Sandbox Metrics (`check.mjs --stride 9` + `sheet.py`)

| ID | Duration | Straight Elbow / Knee | Contact / Clearance | Pins Drift | Self-Clip Worst | `v5PinchMin` | `warn` / `err` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `h-db-floor-skull-crusher` | 6.0 s | Elbow top `174.5°` (bottom `~80°`, upper arms vertical fixed) | Torso `+2.0 mm`, Feet `0.0 mm` | `0.0 mm` | `+68.7 mm` | `0.727` | `0 / 0` |
| `h-plank-shoulder-tap` | 6.0 s | Knees `174.2°`, Support elbow `173.2°` (tap `~90–93°`) | Feet `0.0 mm`, Hands `+1.9 / +2.7 mm`, wide feet `±0.24 m` | `0.0 mm` | `-36.4 mm` (`forearmL\|upperArmR`, intentional shoulder tap contact; visually clean) | `0.692` | `0 / 0` |
| `h-db-reverse-lunge` | 8.0 s | Standing knee `177.1°`, Elbows `173.7–174.2°` | Stance feet `0.0 mm`, Rear knee hover `+26.4/+27.3 mm` (`shin +22.3/+22.5 mm`) | `0.0 mm` | `+82.0 mm` | `0.852` | `0 / 0` |
| `h-db-single-leg-rdl` | 6.0 s | Rear knee `174.3–174.5°`, Stance knee `159.8–159.9°`, Elbows `173.5–175.8°` | Left foot `0.0 mm`, Right foot `+119.6 mm` | `0.0 mm` | `+57.1 mm` | `0.841` | `0 / 0` |
| `h-chair-seated-db-shoulder-press` | 6.0 s | Overhead lockout elbows `174.5°` (start `~80°`) | Chair seat thigh `-2.8 / -3.2 mm`, Feet `0.0 mm` | `0.0 mm` | `+89.9 mm` | `0.800` | `0 / 0` |
| `h-supine-scissor-kick` | 6.0 s | **已跳过不入库**（修正后 1 号机实测渲染接缝 `0.287 > 0.25` 超线，不重渲；沙箱 knees `175.4–175.7°`, `30–45°`） | Torso `+6.3 mm`, Hands `+1.9 / +2.7 mm`, Feet `+426.1 / +443.4 mm` | `0.0 mm` | `+15.6 mm` | `0.841` | `0 / 0` |
