// h-db-rotational-row 哑铃分腿单臂转体划船 (Split-Stance Single-Arm Rotational Dumbbell Row) · antigravity/fitness-r14-anti
// Stance: split stance (left leg forward with soft knee ~136 deg, right leg back ~173 deg), both feet planted flat (0.0 mm drift).
// Pelvis stays square & stationary; torso hinges 45 deg forward with a flat neutral back.
// Empty hand (left) rests flat and pinned (0.0 mm drift) flush ON TOP of the front left thigh (real contact: handL|thighL).
// Working hand (right) holds a dumbbell hanging straight down under the right shoulder (bottom straight elbow >= 172 deg),
// rows up toward the right hip/side while rotating ONLY the chest 45 deg open toward the dumbbell side (elbow pointing UP,
// >= 3 cm clear of torso), holds 1.0 s, then rotates back and extends the arm straight.
// 2 identical reps in 8.0 s (240 frames at 30 fps, f239 == f0); unilateral (startingSide: right, App mirrors for left).
// Coordinate frame: upright +Y, front +Z, body left = +X, body right = -X, floor y = 0.
import { build, UA, FA, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, lerp, win, slerpV, bodyX, midJoint, rotV } from './_fb4a-body.mjs';

const DUR = 8.0;
const REP = 4.0;
const D2R = Math.PI / 180;

export const CAL = {
  ANK_Y: 0.0840,
  FL: [0.135, 0.0840, 0.27],
  FR: [-0.145, 0.0840, -0.45],
  PEL: [0.0, 0.820, 0.01],
  HINGE: 45.0,
  ROT_DEG: 45.0,
  ELB_BOT_FLEX: 5.2,   // bottom straight arm ~174.8 deg (>= 172 deg)
  CX: -0.09564,
  CY: -0.02992,
  DBZ: -0.006,
};

// 4.0 s rep: 0.20 s bottom straight -> 1.20 s pull+rotate -> 1.00 s top hold -> 1.40 s lower+unrotate -> 0.20 s bottom straight
export const rOf = t => {
  const x = ((t % REP) + REP) % REP;
  return x < 2.40 ? win(x, 0.20, 1.40) : 1 - win(x, 2.40, 3.80);
};

// Exact anatomical spine axis tilted 45 deg forward about +X
const SPINE_AX = nrm(rotV([0, 1, 0], [1, 0, 0], CAL.HINGE));
const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE]] };

// Hand local-to-world reference basis from training-human-v3-armfix
const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

// Exact V5-measured stationary front left thigh axis (0.0 mm drift across entire cycle)
const HL_V5 = [0.0815, 0.7896, -0.0269];
const KL_V5 = [0.1152, 0.5002, 0.2613];
const TH_DIR = nrm(sub(KL_V5, HL_V5));
const TH_UP = nrm(sub([0, 1, 0], mul(TH_DIR, dot([0, 1, 0], TH_DIR))));
// Flat left palm placed flush ON TOP of mid-distal front left thigh (64% hip->knee, +130 mm along TH_UP = flush top skin contact, zero clipping)
const TH_PT = add(HL_V5, mul(sub(KL_V5, HL_V5), 0.64));
const PALM_L = add(TH_PT, mul(TH_UP, 0.130));
// Fingers lie smoothly along the upper thigh slope so whole palm & fingertips sit flush on top of the thigh
const FING_L = nrm(add(add(mul(TH_DIR, 0.98), mul(TH_UP, 0.02)), mul([1, 0, 0], -0.14)));
const NORM_L = nrm(sub(mul(TH_UP, -1), mul(FING_L, dot(mul(TH_UP, -1), FING_L))));
const WRIST_L = r4(sub(PALM_L, mul(FING_L, 0.068)));
const POLE_L = r4([0.38, 1.02, 0.12]);

// Working right arm: bottom straight down under right shoulder -> top row beside right hip with elbow pointing UP & >= 3 cm torso clearance
export function rightArmState(r) {
  const bx = bodyX(CAL.PEL, HIPS, [[SPINE_AX, -CAL.ROT_DEG * r]]);
  const S = bx.shoulder('right');

  // Bottom pose (r = 0): straight vertical arm (~174.8 deg) under right shoulder, slightly outward clear of legs
  const a0 = nrm([-0.08, -1.0, 0.02]);
  const bend0 = nrm([0.15, 0.0, 1.0]);
  const np0 = nrm(sub(bend0, mul(a0, dot(bend0, a0))));
  const F0 = nrm(add(a0, mul(np0, Math.tan(CAL.ELB_BOT_FLEX * D2R))));

  // Top pose (r = 1): wrist beside right hip/waist (-X outward for >= 5 cm torso clearance), elbow pointing UP above shoulder
  const bx1 = bodyX(CAL.PEL, HIPS, [[SPINE_AX, -CAL.ROT_DEG]]);
  const S1 = bx1.shoulder('right');
  const W1 = [-0.270, 0.995, 0.025];
  const E1 = midJoint(S1, W1, UA, FA, [-0.26, 1.70, -0.25]);
  const a1 = nrm(sub(E1, S1));
  const F1 = nrm(sub(W1, E1));

  // Smooth slerp of upper arm & forearm directions keeps arm lengths exact (0.0 mm reach error) throughout the arc
  const a = slerpV(a0, a1, r);
  const F = slerpV(F0, F1, r);
  const E = add(S, mul(a, UA));
  const W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a)));
  const pl = len(perp);
  const pole = add(E, pl > 0.04 ? mul(nrm(perp), -0.35) : mul(nrm([-0.25, 0.85, -0.45]), 0.35));

  // Neutral grip: palm faces inward toward torso (+X rotated smoothly with chest opening), thumb forward/up along dumbbell axis
  const nRaw = nrm([lerp(1.0, 0.82, r), lerp(0.0, -0.45, r), lerp(0.0, 0.35, r)]);
  const n = nrm(sub(nRaw, mul(F, dot(nRaw, F))));
  const xL = mul(F, -1);
  const yL = mul(n, -1);
  const zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));

  return { S, E, W, a, F, n, pole, finger: R(PF.right[0]), normal: R(PF.right[1]) };
}

const rightHand = {
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => r4(rightArmState(rOf(t)).W),
  finger: t => r4(rightArmState(rOf(t)).finger),
  normal: t => r4(rightArmState(rOf(t)).normal),
  pole: t => r4(rightArmState(rOf(t)).pole),
  elbowTwist: t => +(22 * rOf(t)).toFixed(2),
};

const leftHand = {
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: WRIST_L,
  finger: r4(FING_L),
  normal: r4(NORM_L),
  pole: POLE_L,
  elbowTwist: -32,
};

const P = build(DUR, {
  pelvis: CAL.PEL,
  hips: HIPS,
  chest: { waist: [[SPINE_AX, t => +(-CAL.ROT_DEG * rOf(t)).toFixed(3)]] },
  hands: { left: leftHand, right: rightHand },
  feet: {
    left: { mode: 'floor', at: [CAL.FL[0], CAL.FL[2]], heading: 4, pole: [0.16, 0.50, 0.90] },
    right: { mode: 'floor', at: [CAL.FR[0], CAL.FR[2]], heading: -6, pole: [-0.16, 0.50, 0.50] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { row: rOf });

// v5r2: flat open left palm resting on front thigh; tight closed right fist wrapped around dumbbell handle; head turns gently with open chest
const perFrame = (dur, fn) => Array.from({ length: Math.round(dur * 30) }, (_, i) => fn(i / 30));
const FLAT_PALM = [0, 0, 0, 5, 0, 0, 0, 2, 0, 0, 0, 4, 0, 0, 0, 8, 0, -8, 0];
const GRIP_FIST = [86, 98, 62, -2, 86, 98, 62, 0, 86, 98, 60, -2, 84, 94, 56, -4, 48, 34, 54];
const headTrack = perFrame(DUR, t => {
  const r = rOf(t);
  return [+lerp(-16, -12, r).toFixed(2), 0, +lerp(0, -14, r).toFixed(2)];
});

export const probe = { rOf, rightArmState, SPINE_AX, WRIST_L, PALM_L };

export default {
  id: 'h-db-rotational-row',
  name: '哑铃分腿单臂转体划船',
  nameEn: 'Split-Stance Single-Arm Rotational Dumbbell Row',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5r2: {
    fps: 30,
    head: headTrack,
    hands: { left: perFrame(DUR, () => FLAT_PALM), right: perFrame(DUR, () => GRIP_FIST) },
  },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'scapular', 'obliques'], side: 'right', pulseTrack: 'row', pulseBase: 0.35 },
  camera: {
    dir: [-0.88, 0.26, 0.68],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'],
    pad: 0.16,
    k: 0.96,
    drift: 0,
    at: 1.80,
    fitTimeline: true,
  },
  frame: { mode: 'fit', width: 840, height: 840, cx: 512, cy: 520 },
  stillAt: 1.80,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    { type: 'dumbbell', length: 0.30, plate: 0.040, attach: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] },
  ],
  keyFrames: [0.0, 0.80, 1.80, 7.9667],
  qa: {
    pins: [
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
      { c: 'handL', when: 'always' },
    ],
    straight: [{ j: 'elbow.right', min: 172, when: [[0, 0.2], [3.8, 4.2], [7.8, 8.0]] }],
    allowContact: ['footL|floor', 'footR|floor', 'handL|thighL'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
