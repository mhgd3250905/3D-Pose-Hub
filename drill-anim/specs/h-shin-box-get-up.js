// h-shin-box-get-up 90/90 起身到跪立 · antigravity/fitness-b4
// 90/90 sit (upright torso, hands off mat) -> press both knees & shins into mat, drive hips up & forward to tall kneeling (full hip extension) -> sit back under control (2-1-2, single side: right leg front / left leg side-back).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { footRot, tilt } from '../lib/foot-orient.mjs';
import { TH, SH, UA, FA, sg, add, sub, mul, dot, len, nrm, ez, lerp, reach, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
// Tempo 2-1-2: 0.4s sit -> 2.0s rise (2) -> 1.0s tall hold (1) -> 2.0s sit back (2) -> 0.6s sit
const uOf = t => {
  if (t < 0.4 || t > 5.4) return 0;
  if (t < 2.4) return ez((t - 0.4) / 2.0);
  if (t < 3.4) return 1;
  return 1 - ez((t - 3.4) / 2.0);
};

// Shins & knees planted cleanly on the mat (elevated to V5 knee/shin/foot radius so skin rests ~0-6 mm on mat top with 0 penetration)
const KR = [-0.14, 0.073, 0.22], KL = [0.27, 0.056, -0.04];
const SHIN_R_DIR = nrm([0.40, -0.002, 0.08]), SHIN_L_DIR = nrm([0.05, 0.006, -0.41]);
const AR = add(KR, mul(SHIN_R_DIR, SH));
const AL = add(KL, mul(SHIN_L_DIR, SH));

// Plantarflexed resting feet on mat following _9090-feet.mjs outer/inner edge orientation
const TOE_R = tilt(SHIN_R_DIR, [0, 0, 1], 42), TOE_L = tilt(SHIN_L_DIR, [1, 0, 0], 28);
const ROT_R = footRot(TOE_R, [0, -1, 0], [-1, 0, 0]);
const ROT_L = footRot(TOE_L, [0, -1, 0], [-1, 0, 0]);

// Precompute exact 2-sphere trajectory (|HL - KL| == TH && |HR - KR| == TH at all N+1 steps)
function solveXZ(py, pitch, yaw, roll, seedX, seedZ) {
  let px = seedX, pz = seedZ;
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], pitch], [[0, 0, 1], roll], [[0, 1, 0], yaw]] };
  for (let it = 0; it < 40; it++) {
    const X = bodyX([px, py, pz], hips, []);
    const eL = len(sub(X.hip('left'), KL)) - TH, eR = len(sub(X.hip('right'), KR)) - TH;
    if (Math.abs(eL) + Math.abs(eR) < 1e-6) return [px, py, pz];
    const eps = 1e-4;
    const Xx = bodyX([px + eps, py, pz], hips, []), Xz = bodyX([px, py, pz + eps], hips, []);
    const J00 = (len(sub(Xx.hip('left'), KL)) - TH - eL) / eps, J01 = (len(sub(Xz.hip('left'), KL)) - TH - eL) / eps;
    const J10 = (len(sub(Xx.hip('right'), KR)) - TH - eR) / eps, J11 = (len(sub(Xz.hip('right'), KR)) - TH - eR) / eps;
    const det = J00 * J11 - J01 * J10;
    if (Math.abs(det) < 1e-9) break;
    px -= (J11 * eL - J01 * eR) / det;
    pz -= (-J10 * eL + J00 * eR) / det;
  }
  return [px, py, pz];
}

const STEPS = 80;
const TABLE = [];
let sx = -0.16, sz = -0.20;
const pyAt = u => 0.146 + (0.488 - 0.146) * u;
const pitchAt = u => 16 * Math.sin(Math.PI * u) - 6 * (1 - u);
const yawAt = u => 18 * (1 - u) + 32.7 * u;
const rollAt = u => -4 * (1 - u);
for (let k = 0; k <= STEPS; k++) {
  const u = k / STEPS;
  const p = solveXZ(pyAt(u), pitchAt(u), yawAt(u), rollAt(u), sx, sz);
  sx = p[0]; sz = p[2];
  TABLE.push(p);
}
const pelFromU = u => {
  const k = Math.min(STEPS - 1, Math.max(0, Math.floor(u * STEPS)));
  const s = u * STEPS - k;
  return lerp(TABLE[k], TABLE[k + 1], s).map(v => +v.toFixed(5));
};

const hipsDesc = {
  up: [0, 1, 0], front: [0, 0, 1],
  rot: [[[1, 0, 0], t => pitchAt(uOf(t))], [[0, 0, 1], t => rollAt(uOf(t))], [[0, 1, 0], t => yawAt(uOf(t))]],
};
const waistDesc = [
  [[0, 0, 1], t => 4 * (1 - uOf(t))],
  [[1, 0, 0], t => 6 * (1 - uOf(t)) - 4 * Math.sin(Math.PI * uOf(t))],
];

// Hands held comfortably in front of chest off the mat (elbows natural down & wide, no chest pinching)
const guardHand = side => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: t => { const u = uOf(t); return [sg(side) * (0.17 - 0.02 * u), 1.19 + 0.05 * u, 0.30 - 0.05 * u]; },
  finger: [-(sg(side) * 0.45), 0.78, 0.42].map(v => +v.toFixed(4)),
  normal: [-sg(side) * 0.72, -0.60, -0.34].map(v => +v.toFixed(4)),
  poleUp: [sg(side) * 0.36, 1.05, -0.08],
});

// Exact pole keeping engine midJoint knee GLUED to target knee K on the mat!
function kneePole(side, t) {
  const u = uOf(t);
  const P_t = pelFromU(u);
  const hipsAt = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], pitchAt(u)], [[0, 0, 1], rollAt(u)], [[0, 1, 0], yawAt(u)]] };
  const X = bodyX(P_t, hipsAt, []);
  const H = X.hip(side), K = side === 'left' ? KL : KR, A = side === 'left' ? AL : AR;
  const v = sub(K, H), ax = nrm(sub(A, H));
  const perp = nrm(sub(v, mul(ax, dot(v, ax))));
  return add(K, mul(perp, 0.45)).map(v => +v.toFixed(5));
}

const P = build(DUR, {
  pelvis: t => pelFromU(uOf(t)),
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: { left: guardHand('left'), right: guardHand('right') },
  feet: {
    // Ankle and knee targets pinned in world space -> shins & knees stay glued to mat throughout!
    left: { mode: 'free', frame: 'world', ankle: AL.map(v => +v.toFixed(5)), rot: ROT_L, pole: t => kneePole('left', t) },
    right: { mode: 'free', frame: 'world', ankle: AR.map(v => +v.toFixed(5)), rot: ROT_R, pole: t => kneePole('right', t) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { rise: uOf });

const handPose = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-shin-box-get-up',
  name: '90/90 起身到跪立',
  nameEn: 'Shin-Box Get-Up',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handPose, right: handPose } },
  highlight: { groups: ['glute-max', 'hip-abductors'], side: 'both', pulseTrack: 'rise', pulseBase: 0.3 },
  camera: { dir: [0.55, 0.32, 1], fit: ['head', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 2.9, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 780, cx: 512, cy: 520 },
  stillAt: 2.9,
  props: [{ type: 'mat', at: [0.05, 0, 0.0], size: [1.6, 1.0, 0.006] }],
  keyFrames: [0.2, 1.4, 2.9, 4.4],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
};
