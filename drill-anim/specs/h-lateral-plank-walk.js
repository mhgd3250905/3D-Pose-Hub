// h-lateral-plank-walk 直臂平板横向行走 (Lateral Plank Walk) · fitness-b5 (2026-12-04, sandbox draft).
// Straight-arm high plank (hands under the shoulders, body one line, on the balls of the feet). Right hand and right foot lift and
// step out to the right together, then the left hand and left foot follow the same distance: one step. Three steps to the right,
// then three to the left (left pair leads) back to the start. Hips do not twist or sag (only the ~6 deg roll over the supporting line while a pair is lifted); elbows and knees stay straight.
// Frame of h-plank-to-down-dog / _floor-pushup-r1 (head -X, face down, body left +Z; right = -Z). CPU solve px/py/h0 with straight-limb
// reaches; pelvis z follows the mean of the four contacts plus a 1.5 cm shift over the supporting side while a pair is in the air.
// Each limb: lift first, travel while clear, set down on its target (travel ends before touchdown, so nothing slides in or out).
// Loop 6 s: one step per second (lead pair 0.05-0.50 s, trail pair 0.50-0.95 s).
import { build } from '../lib/home-anim.mjs';
const DUR = 6, HW = 0.215, FW = 0.10, D = 0.16, HX = -0.01, PITCH = 78, TOE = 1.198;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const win = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// step k (0..5): direction -1 (right) for k<3, +1 (left) after; lead side = the side it moves toward
const dirK = k => (k < 3 ? -1 : 1);
const leadK = k => (k < 3 ? 'right' : 'left');
const moveW = (side, k) => (leadK(k) === side ? [0.05, 0.50] : [0.50, 0.95]);
function limb(side, t) {          // -> { z offset, lift weight 0..1 }
  t = ((t % DUR) + DUR) % DUR; let z = 0, lift = 0;
  for (let k = 0; k < 6; k++) { const [a, b] = moveW(side, k), w = win(t, k + a, k + b);
    z += dirK(k) * D * ss((w - 0.15) / 0.7); if (w > 0 && w < 1) lift = Math.sin(Math.PI * w) ** 2; }
  return { z, lift };
}
const sgn = s => (s === 'left' ? 1 : -1);
const pelvisZ = t => { const m = ['left', 'right'].reduce((a, s) => a + limb(s, t).z, 0) / 2;
  const sh = 0.015 * (limb('right', t).lift - limb('left', t).lift); return +(m + sh).toFixed(4); };
const hand = s => {
  const at = t => [HX, +(sgn(s) * HW + limb(s, t).z).toFixed(4)];
  const pole = t => [0.42, 0.29, +(sgn(s) * (HW + 0.30) + limb(s, t).z).toFixed(4)];
  return { plant: { mode: 'floor', at, finger: [-1, 0], pole },
    free: { mode: 'free', frame: 'world', relativeToPlant: true, wrist: [0, 0.025, 0], finger: [-1, 0, 0], normal: [0, -1, 0], pole },
    w: t => +limb(s, t).lift.toFixed(4), relax: 0 };
};
const ankX = +(TOE + 0.194 * Math.cos(PITCH * Math.PI / 180)).toFixed(4);
const foot = s => ({ mode: 'floor', at: t => [ankX, +(sgn(s) * FW + limb(s, t).z).toFixed(4)], heading: -90, pitch: PITCH, floor: 0.006,   // floor: rigid foot points sit ~6 mm above the skinned toe
  lift: t => +(0.032 * limb(s, t).lift).toFixed(4) });
// the lifted pair's side rolls up ~6 deg about the long axis (the body pivots over the supporting hand-foot line), so the lifted
// hand clears the mat with the elbow straight instead of bending
const roll = t => +(6 * (limb('right', t).lift - limb('left', t).lift)).toFixed(3);
const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
const P = build(DUR, {
  pelvis: [0.42, 0.40, pelvisZ],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -15], [[1, 0, 0], roll]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    reach('leftArm', 178.5, 5), reach('rightArm', 178.5, 5), reach('leftLeg', 178, 4), reach('rightLeg', 178, 4),
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 }, { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: HX, weight: 0.6 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
}, { step: t => Math.max(limb('left', t).lift, limb('right', t).lift) });
export default {
  id: 'h-lateral-plank-walk', name: '直臂平板横向行走', nameEn: 'Lateral Plank Walk',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'deltoids'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  camera: { dir: [-0.85, 0.75, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.04, k: 1, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 520 },
  keyFrames: [0, 0.27, 0.72, 3.0],
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.55, 0, -0.24], size: [1.93, 1.15, 0.006] }],
  qa: {
    straight: ['left', 'right'].flatMap(side => [{ j: 'knee.' + side, min: 171 }, { j: 'elbow.' + side, min: 165 }]),
    allowContact: [],
  },
};
