// vid-b-sit-slouch 久坐坐姿·驼背骨盆后倾（错误示范） (video clip library r2, 2026-12-01; tools/vid-library-r2). Not a training action:
// the WRONG half of the B pair vid-b-sit-slouch-{wrong,right}. = vid-b-sit-upright.js (the RIGHT half) + ONE constant track 'slouch'
// (1 on every frame), so feet, chair, breathing, timing and camera are identical; only the set point differs:
//   - pelvis rolls back onto the tailbone (posterior tilt: hips +5 -> -18 deg) and slides 4 cm forward on the seat, 1 cm lower;
//   - the whole back rounds (waist flexion +46 deg on top of the upright -4 deg);
//   - shoulders round forward and drop (shift +4 cm forward, -1.5 cm down);
//   - forward head: the chin pokes up / forward relative to the rounded chest (head flex -8 deg) so the eyes come up toward a screen, as when
//     craning at a screen;
//   - the palms slide 3 cm further down the thighs (same as o-seated-catcow 'cat').
// Error shown: typical desk slouch (驼背 + 骨盆后倾 + 头前伸) - the posture behind 久坐腰酸 / 颈肩酸.
import base, { DUR, inhale } from './vid-b-sit-upright.js';
import { perFrame } from '../lib/flare2-r2.mjs';
const s = structuredClone(base);
s.id = 'vid-b-sit-slouch'; s.name = '久坐坐姿·驼背骨盆后倾（错误示范）'; s.nameEn = 'Desk Sitting - Slouched (wrong)';
const HEAD = -8;
s.timeline.tracks.slouch = [[0, 1], [DUR, 1]];
s.pose.deltas.slouch = {
  pelvis: [0, -0.01, 0.04],
  hips: { rot: [[[1, 0, 0], -18]] },
  chest: { waist: [[[1, 0, 0], 46]] },
  shoulders: { shift: [0, -0.015, 0.04] },
  hands: { left: { palmAt: [0.13, 0.60, 0.30], wrist: [0.13, 0.63, 0.24] }, right: { palmAt: [-0.13, 0.60, 0.30], wrist: [-0.13, 0.63, 0.24] } },
};
s.v5r2.head = perFrame(DUR, t => [+(HEAD - 1 * inhale(t)).toFixed(2), 0, 0]);
s.vid = { ...s.vid, half: 'wrong', base: 'vid-b-sit-upright' };
export default s;
