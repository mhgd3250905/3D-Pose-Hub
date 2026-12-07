// h-horse-stance-twist-reach 马步平举转体 (Horse Stance Trunk Rotation; renamed from 马步前平举转体 / Horse Stance Twist Reach in fix-r1, 2026-12-05, motion unchanged) · fitness-b11 (Hark, 2026-12-04, branch qua/fitness-b11-hark).
// Hold a wide horse stance, both arms straight out in front at shoulder height, palms facing each other. Turn the chest about 35 deg
// to the right (pelvis, knees and feet still), the arms and head going with the chest, hold, come back to centre; then to the left.
// 10.667 s loop (320 frames) = right then left, 5.333 s each: still 0-0.4 s, turn 0.4-1.9 s, hold 1.9-2.9 s, back 2.9-4.4 s,
// still 4.4-5.333 s; t = 0 = 10.667 s (loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Stance: the horse stance of
// h-horse-stance-punch (fitness-b10; constants in drill-anim/specs/_fb11h-raise.mjs). Turn: the chest (with head and arms) rotates
// about world Y at the waist; arms rigid in chest coordinates (forward, TO deg out, elbows ELB deg soft, pits in and up).
// Turn sign: right-hand rule about +Y takes the front (+Z) toward +X = body LEFT, so the right turn (first half) is -TURN; checked on
// the V5 joints: at the right hold (f78) the left upper-arm root is 105 mm forward and the right one 110 mm back (chest faces the body's
// right, 35 deg), mirrored at the left hold (f234).
// Round 2: round 1 (elbow pit medial and up) read V5 elbow pinch 0.844 (V5 elbow pit +-41 deg off): pit now straight toward the midline: V5 0.853, hub 0.998.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { D2R, horsePelvis, horseHips, horseFoot, armOf, handOf, nrm } from './_fb11h-raise.mjs';

const DUR = 32 / 3, SIDE = 16 / 3;
export const CAL = { TURN: 35, TO: 3, TY: 0, ELB: 5 };
export const tOf = t => { const x = ((t % SIDE) + SIDE) % SIDE; return x < 2.9 ? win(x, 0.4, 1.9) : 1 - win(x, 2.9, 4.4); };
export const angOf = t => { const u = ((t % DUR) + DUR) % DUR; return (u < SIDE ? -1 : 1) * CAL.TURN * tOf(t); };
export function armR(s, c = CAL) {
  const g = sg(s);
  return armOf(s, nrm([g * Math.sin(c.TO * D2R), Math.sin(c.TY * D2R), 1]), [-g, 0, 0.0001], [-g, 0, 0], c.ELB);
}
const hand = s => handOf(s, () => armR(s));
const P = build(DUR, {
  pelvis: horsePelvis(), hips: horseHips, chest: { waist: [[[0, 1, 0], t => +angOf(t).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: horseFoot('left'), right: horseFoot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { turn: tOf });
export const probe = { tOf, angOf, armR };
export default {
  id: 'h-horse-stance-twist-reach', name: '马步平举转体', nameEn: 'Horse Stance Trunk Rotation',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'quadriceps', 'adductors', 'deltoids'], side: 'both', pulseTrack: 'turn', pulseBase: 0.4 },
  camera: { dir: [-0.3, 0.6, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 2.5, 7.8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
