// h-sumo-squat-calf-raise 马步提踵 (Horse Stance Heel Raise) · fitness-b12 (2026-12-04, sandbox draft, Hark).
// Base = h-horse-stance (b1, file unchanged, set-up copied): feet about twice shoulder width, toes out 20 deg, knees push out over
// the toes, torso tall with a slight forward lean, arms forward at shoulder height. Sit down to thighs near level, then keep the
// squat and raise both heels (pivot on the balls of the feet, ball point fixed: ankle point = ball - L*cos(pitch) along the
// heading, as in the b9/b11 toprock foot model), hold 1 s, lower; twice; then stand up. The knee angle is held by the solver
// (pelvis height py), so the pelvis rises with the heels and the knees do not change bend.
// Facing +Z, head +Y, body left = +X. Loop 11 s: 0.4 stand, 1.6 down, 0.4 settle, 2 x (0.9 up, 1.0 hold, 0.9 down, 0.5 rest),
// 1.6 up, 0.4 stand.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 11, FX = 0.34, L = 0.14, HR = 26, DEG = Math.PI / 180;
const p = keys([[0, 0], [0.4, 0], [2.0, 1], [9.0, 1], [10.6, 0]], DUR);
const heel = keys([[0, 0], [2.4, 0], [3.3, 1], [4.3, 1], [5.2, 0], [5.7, 0], [6.6, 1], [7.6, 1], [8.5, 0]], DUR);
const knee = t => 177 - 93 * p(t);
const lean = t => 2 + 10 * p(t);
const armW = t => 10 + 78 * p(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, armW(t) + lean(t), 6 + 8 * (1 - p(t)), 0.4855, 0.03)),
  finger: t => r4(armDir(s, armW(t) + lean(t), 6 + 8 * (1 - p(t)))), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
// ball point fixed; flat foot at [+-FX, 0] (as in h-horse-stance)
const foot = (s, H) => { const h = H * DEG, B = [sg(s) * FX + L * Math.sin(h), L * Math.cos(h)];
  return { mode: 'floor', heading: H, pitch: t => +(HR * heel(t)).toFixed(3), poleLow: [sg(s) * 0.75, 0.45, 1],
    at: t => { const c = Math.cos(HR * heel(t) * DEG); return r4([B[0] - L * c * Math.sin(h), B[1] - L * c * Math.cos(h)]); } }; };
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.05 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left', 20), right: foot('right', -20) },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { heel });
export default {
  id: 'h-sumo-squat-calf-raise', name: '马步提踵', nameEn: 'Horse Stance Heel Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['calves', 'quadriceps', 'adductors'], side: 'both', pulseTrack: 'heel', pulseBase: 0.3 },
  camera: { dir: [0.45, 0.22, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 3.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.8,
  props: [],
  keyFrames: [0.2, 2.2, 3.8, 9.8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};
