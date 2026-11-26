// t-reverse-plank-hold 直腿后撑静态（反向平板） (reverse plank hold, straight legs) · Flare 练前热身第二版 r2
// (2026-11-26, branch codex/flare-warmup-r2). Standard: tools/flare-warmup-r2/standards/t-reverse-plank-hold.md.
// 开哥定稿：坐地、双手撑在身后、双腿伸直，抬臀让身体成一直线并保持，30 秒；徒手、瑜伽垫、热身用。
// NOT erectors-A (that one lifts and lowers the hips, 2 reps / 8 s): here the hips stay up for the whole loop.
// Body = erectors-A-r3.js (imported, file unchanged = the production erectors-A: hands flat under the shoulders, fingers toward the
// feet, arms locked with the r3 whole-arm roll (no candy-wrapper elbow), heels on the mat, legs straight) held at its top ('lift' = 1:
// shoulders, hips and heels in one straight line). Changes: 'lift' held at 1 for the whole 8 s loop (hold; the App times 30 s),
// V5 flat palms (v5r2 'flat'), constant highlight on the back chain (erectors, glute-max, hamstrings).
import base from './erectors-A-r3.js';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 8;
const s = structuredClone(base);
s.id = 't-reverse-plank-hold';
s.name = '直腿后撑静态（反向平板）';
s.nameEn = 'Reverse Plank Hold';
s.timeline = { duration: DUR, tracks: { lift: [[0, 1], [DUR, 1]] } };
s.v5r2 = { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } };
s.highlight = { groups: ['erectors', 'glute-max', 'hamstrings'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 };
s.keyFrames = [0.2, 4.0];
s.stillAt = 2.0;
s.camera = { ...s.camera, at: 2.0, drift: 0 };
s.flareWarmup = { version: 'r2', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
