// h-star-jump 星形跳 (Star Jump) · fitness-r14 batch 13 (Hark 第 26 批, 2026-12-06, sandbox draft).
// From a half squat (feet hip-width, trunk leaning forward, arms hanging beside the legs), drive up through the legs, leave the floor
// and open arms and legs together into an X in the air (knees and elbows straight, arms ~50 deg above horizontal, feet ~68 cm
// apart); close arms and legs again before touchdown, land on the balls of the feet with soft knees and sink back into the half
// squat. Loop 4 s = two reps of 2 s: squat 0-0.40, drive 0.40-0.65, flight 0.65-1.00 (X at 0.82), land/absorb 1.00-1.35, hold.
// Hop mechanics of h-jumping-jack (floor feet + lift, reach constraint on the knees, solver on pelvis height); squat lean and pelvis
// back shift as in t-squat-jump. Frame: facing +Z, head +Y, body left +X.
import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';
const fps = 30, REP = 2, duration = 2 * REP;
const TO = 0.65, TD = 1.00, AR = 0.4842;                 // AR: elbows ~174 deg
const ph = t => ((t % REP) + REP) % REP;
function clearance(t) { const u = ph(t) - TO; return u > 0 && u < TD - TO ? 0.5 * 9.81 * u * (TD - TO - u) : 0; }
const K = pts => keys(pts, REP);
const spread = K([[0, 0], [TO, 0], [0.82, 1], [0.86, 1], [0.98, 0]]);
const kneeAngle = K([[0, 100], [0.40, 100], [TO, 176], [0.70, 177], [0.95, 177], [TD, 168], [1.15, 125], [1.35, 100]]);
const lean = K([[0, 28], [0.40, 28], [TO, 5], [0.95, 3], [1.15, 16], [1.35, 28]]);
const pz = K([[0, -0.11], [0.40, -0.11], [TO, -0.02], [0.95, -0.02], [1.15, -0.07], [1.35, -0.11]]);
const pitch = K([[0, 0], [0.40, 0], [TO, 30], [0.80, 34], [TD - 0.02, 16], [1.12, 0]]);
const psi = K([[0, 14], [0.45, 14], [TO, 70], [0.82, 140], [0.88, 140], [TD, 60], [1.15, 14]]);
const phi = t => lean(t) + 4;
const hand = side => ({
  mode: 'free', frame: 'chest',
  wrist: t => armWrist(side, phi(t), psi(t), AR),
  finger: t => armDir(side, phi(t), psi(t)),
  normal: t => { const a = psi(t) * Math.PI / 180; return [-sg(side) * Math.cos(a), -Math.sin(a), 0]; },
  poleUp: [sg(side) * 0.39, 1.05, -0.32],
});
const foot = side => ({
  mode: 'floor', at: t => [sg(side) * (0.11 + 0.23 * spread(t)), 0], heading: sg(side) * 6, pitch, lift: clearance,
  pole: t => [sg(side) * (0.16 + 0.20 * spread(t)), 0.5, 0.8],
});
const animation = build(duration, {
  pelvis: t => [0, 0.80 + clearance(t), pz(t)], hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['leftLeg', 'rightLeg'].map(limb => ({ type: 'reach', limb, angle: kneeAngle, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { open: spread });

export default {
  id: 'h-star-jump', name: '星形跳', nameEn: 'Star Jump',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: animation.base, deltas: animation.deltas },
  timeline: { duration, tracks: animation.tracks },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves', 'deltoids'], side: 'both', pulseTrack: 'open', pulseBase: 0.35 },
  camera: { dir: [0.45, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.14, k: 1, at: 0.84, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0.84,
  keyFrames: [0.2, 0.6, 0.84, 1.3],
  qa: { pins: [], straight: [], allowContact: [] },
};
