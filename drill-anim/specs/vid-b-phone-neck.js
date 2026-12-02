// vid-b-phone-neck 坐着低头看手机（错误示范） (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action: the WRONG
// half of the B pair vid-b-phone-neck-{wrong,right}. = vid-b-phone-upright.js (the RIGHT half) + ONE constant track 'neck' (1 on every
// frame), so chair, feet, breathing, thumb taps, timing and camera are identical; only the set point differs:
//   - the empty-hand "phone" drops to the lap / belly (palms ~0.80 m high, 37 cm in front, facing up toward the face);
//   - the head hangs: chin down 35 deg (V5 neck 45 % / head 55 %), the classic 低头族 "text neck";
//   - the back rounds to follow (pelvis rolls back 5 -> -8 deg and slides 3 cm forward, waist flexion +24 deg), shoulders round forward
//     (shift +3.5 cm forward, -1 cm down).
// Error shown: looking down at a phone in the lap (低头看手机 -> 颈前伸 / 圆肩 / 驼背).
import base, { DUR, inhale, HANDS } from './vid-b-phone-upright.js';
import { perFrame } from '../lib/flare2-r2.mjs';
const s = structuredClone(base);
s.id = 'vid-b-phone-neck'; s.name = '坐着低头看手机（错误示范）'; s.nameEn = 'Text Neck, Seated (wrong)';
const HEAD = 35;
s.timeline.tracks.neck = [[0, 1], [DUR, 1]];
s.pose.deltas.neck = {
  pelvis: [0, -0.005, 0.03],
  hips: { rot: [[[1, 0, 0], -8]] },
  chest: { waist: [[[1, 0, 0], 24]] },
  shoulders: { shift: [0, -0.01, 0.035] },
  hands: { left: HANDS.low(1), right: HANDS.low(-1) },
};
s.v5r2.head = perFrame(DUR, t => [+(HEAD - 1 * inhale(t)).toFixed(2), 0, 0]);
s.vid = { ...s.vid, half: 'wrong', base: 'vid-b-phone-upright' };
export default s;
