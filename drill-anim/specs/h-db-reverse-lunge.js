// h-db-reverse-lunge 双手垂握哑铃后撤步弓步蹲 · antigravity/fitness-b10-anti
// Standing upright (knees >= 172 deg) with dumbbells hanging beside hips.
// Alternates stepping back R (rep 1) then L (rep 2); bottom back knee hovers 2-3 cm (+20..+32 mm) above mat, never touching floor (8.0 s, f239 == f0 -> 30fps).
import { build, keys, sg, r4, REST } from './_home-armfix-r1.mjs';
import { UA, FA, TH, SH, DEG } from '../lib/ss-geo.mjs';
import { ez, add, sub, mul, dot, nrm, cross } from './_fb4a-body.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';

const FIST = 0.099;
const dbGrip = (side, E, f, a) => {
  f = nrm(f);
  a = nrm(sub(a, mul(f, dot(a, f))));
  return gripPose(side, add(E, mul(f, FA + FIST)), a, mul(cross(f, a), -sg(side)));
};
const DB = side => {
  const A = gripAttach(side);
  return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot };
};

const DUR = 8.0, FX = 0.115, ZB = 0.68, LIFT = 0.055;
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const U = keys([[0, 0], [0.15, 0], [1.05, 1], [3.0, 1], [3.85, 0], [4.0, 0]], 4);
const Dp = keys([[0, 0], [0.45, 0], [1.90, 1], [2.30, 1], [3.60, 0], [4.0, 0]], 4);
const local = t => ((t % DUR) + DUR) % DUR;
const repOf = t => (local(t) < 4 ? 'right' : 'left');
const u = s => t => (repOf(t) === s ? U(local(t) % 4) : 0);
const d = t => Dp(local(t) % 4);
const uR = u('right'), uL = u('left');

const pitchOf = (uu, dd) => 46 * sm((uu - 0.55) / 0.45) + 14 * dd;
const toeDz = p => -0.075 * Math.sin(p * DEG) + 0.16 * Math.cos(p * DEG);

const foot = s => {
  const uu = s === 'right' ? uR : uL;
  const dd = t => (repOf(t) === s ? d(t) : 0);
  const pit = t => pitchOf(uu(t), dd(t));
  const z = t => {
    const v = uu(t);
    const zToeBack = -ZB + toeDz(46);
    const zBack = zToeBack - toeDz(pit(t));
    return zBack * sm(v / 0.92);
  };
  return {
    mode: 'floor',
    at: t => r4([sg(s) * FX, z(t)]),
    heading: sg(s) * 4,
    pitch: pit,
    lift: t => +(LIFT * Math.sin(Math.PI * sm(uu(t) / 0.92))).toFixed(4),
    poleLow: [sg(s) * 0.19, 0.55, 1.0],
  };
};

const arm = (side, t) => {
  const S = REST.shoulder(side);
  const lean = 2 + 7 * back(t) + 3 * d(t);
  const lat = 13.0 * sg(side);
  const ux = Math.sin(lat * DEG);
  const uy = -Math.cos(lat * DEG) * Math.cos(lean * DEG);
  const uz = Math.cos(lat * DEG) * Math.sin(lean * DEG);
  const u = nrm([ux, uy, uz]);
  // +12 deg forearm pitch forward gives ~174.4 deg interior elbow angle with gripPose (0 length-clamp warnings)
  const f = nrm([Math.sin((lat + 1.0 * sg(side)) * DEG), -Math.cos((lat + 1.0 * sg(side)) * DEG) * Math.cos((lean + 12) * DEG), Math.cos((lat + 1.0 * sg(side)) * DEG) * Math.sin((lean + 12) * DEG)]);
  return { S, E: add(S, mul(u, UA)), f, a: [0, 0, 1] };
};

const dbHand = side => {
  const g = t => { const A = arm(side, t); return dbGrip(side, A.E, A.f, A.a); };
  const pole = t => { const A = arm(side, t); return r4([A.E[0] + sg(side) * 0.25, A.E[1] + 0.15, A.E[2] - 0.35]); };
  return {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => g(t).wrist,
    finger: t => g(t).finger,
    normal: t => g(t).normal,
    poleUp: pole,
  };
};

const back = t => (repOf(t) === 'right' ? uR(t) : uL(t));

// Standing v3-armfix pelvisY = 0.957 gives flat feet (<=1mm) & knee ~173.4 deg (>=172 deg, 0 clamp); descent -0.397 hovers rear knee ~25 mm above floor
const P = build(DUR, {
  pelvis: t => r4([0, 0.957 - 0.055 * back(t) - 0.397 * d(t), 0.008 - 0.225 * back(t) - 0.025 * d(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 2 + 7 * back(t) + 3 * d(t)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: dbHand('left'), right: dbHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: d, uR, uL });

export default {
  id: 'h-db-reverse-lunge',
  name: '双手哑铃后撤步弓步蹲',
  nameEn: 'Dumbbell Reverse Lunge',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], scapulaShift: true, groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: {
    dir: [1, 0.16, 0.42],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.14, k: 0.92, drift: 0, at: 2.1, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 2.1,
  props: [
    { type: 'mat', at: [0, 0, -0.25], size: [0.80, 1.85, 0.006] },
    { type: 'gripHand', side: 'right' },
    { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0, 2.1, 4.0, 6.1],
  qa: {
    pins: [{ c: 'footL', when: 'params.uL<0.001' }, { c: 'footR', when: 'params.uR<0.001' }],
    straight: [{ j: 'knee.left', min: 172, when: 'params.uL<0.001&&params.uR<0.001' }],
    allowContact: [],
  },
};
