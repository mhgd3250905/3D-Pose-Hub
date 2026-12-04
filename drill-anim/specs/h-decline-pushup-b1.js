// h-decline-pushup-b1 脚踩椅下斜俯卧撑 (Decline Push-Up, Feet on Chair) · fitness-b1 (2026-12-04, sandbox draft).
// Geometry of the pushup-library-r1 candidate h-decline-pushup(-r2) (insteps on a 34 cm seat, palms planted, knees kept at ~175 deg)
// with the fitness-b1 tempo 2-0-1: lower 2 s, 0.1 s at the bottom, press 1 s. Loop 8 s = 2 reps of 4 s.
import { build, keys } from '../lib/home-anim.mjs';
import { exercise, foot, hand, mat, plank } from './_pushup-advanced-r1.mjs';
const seat = 0.34;
const depth = keys([[0, 0], [0.45, 0], [2.45, 1], [2.55, 1], [3.55, 0]], 4);
const elbow = t => 176 - 89 * depth(t);
const descriptor = plank({
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1, seat), right: foot(-1, seat) },
  elbows: { left: elbow, right: elbow }, planted: { left: 1, right: 1 },
  pelvis: [0.43, 0.48, 0], tilt: 0, lead: t => -0.04 - 0.06 * depth(t),
});
const spec = exercise({
  id: 'h-decline-pushup-b1', name: '脚踩椅下斜俯卧撑（b1 备选）', nameEn: 'Decline Push-Up (Feet on Chair)',
  descriptor, camera: [-0.12, 0.21, 1], peaks: [0.2, 1.45, 2.5, 3.05], tracks: { down: depth },
  props: [mat(), { type: 'chair', at: [1.2, 0, 0], yaw: 90, height: seat, width: 0.50, depth: 0.50, back: 0 }],
});
for (const c of spec.pose.base.constraints) if (c.type === 'reach' && c.limb.endsWith('Leg')) { c.angle = 175; c.weight = 8; }
export default spec;
