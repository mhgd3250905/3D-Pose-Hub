// h-chair-seated-db-shoulder-press 椅坐双哑铃推举 · antigravity/fitness-b10-anti
// Seated upright on chair (seat height 0.45 m, feet planted flat on floor).
// Dumbbells start at shoulder height (elbow ~74 deg), press smoothly overhead to elbow >= 172 deg, pause, and lower (6.0 s, f179 == f0).
import { build, sg, r4, REST } from './_home-armfix-r1.mjs';
import { UA, FA, DEG } from '../lib/ss-geo.mjs';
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

const DUR = 6.0;
const PLANE = 24, TH0 = 64, TH1 = 166, E0 = 104, E1 = 12.0; // gripPose ~30mm offset -> E1=12 gives ~174.4 deg overhead elbow (>= 172 deg, 0 clamp)
function pressP(t) {
  if (t < 0.30) return 0;
  if (t < 2.10) return ez((t - 0.30) / 1.80);
  if (t < 2.80) return 1;
  if (t < 4.65) return 1 - ez((t - 2.80) / 1.85);
  return 0;
}

const arm = (side, t) => {
  const S = REST.shoulder(side);
  const down = [0, -1, 0];
  const out = [sg(side) * Math.cos(PLANE * DEG), 0, Math.sin(PLANE * DEG)];
  const dirAt = a => add(mul(down, Math.cos(a * DEG)), mul(out, Math.sin(a * DEG)));
  const q = pressP(t);
  const th = TH0 + (TH1 - TH0) * q;
  const e = E0 + (E1 - E0) * q;
  return { S, E: add(S, mul(dirAt(th), UA)), f: dirAt(th + e), med: [-sg(side), 0, 0] };
};

const dbHand = side => {
  const g = t => { const A = arm(side, t); return dbGrip(side, A.E, A.f, A.med); };
  const pole = t => {
    const A = arm(side, t), W = add(A.E, mul(A.f, FA));
    return r4(add(A.E, add(mul(nrm(sub(A.E, mul(add(A.S, W), 0.5))), 0.3), [0, 0, -0.04])));
  };
  return {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => g(t).wrist,
    finger: t => g(t).finger,
    normal: t => g(t).normal,
    poleUp: pole,
  };
};

// Chair seat top 0.45 m (PEL.y = 0.594 rests thighs cleanly +1..+2 mm above seat), backrest front face behind torso (~z = -0.20)
const PEL = [0, 0.594, 0.045];
const P = build(DUR, {
  pelvis: PEL,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: dbHand('left'), right: dbHand('right') },
  feet: {
    left: { mode: 'floor', at: [0.145, 0.42], heading: 6, pitch: 0, poleLow: [0.16, 0.55, 1.0] },
    right: { mode: 'floor', at: [-0.145, 0.42], heading: -6, pitch: 0, poleLow: [-0.16, 0.55, 1.0] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { press: pressP });

export default {
  id: 'h-chair-seated-db-shoulder-press',
  name: '椅坐双哑铃推举',
  nameEn: 'Chair Seated Dumbbell Shoulder Press',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], scapulaShift: true, groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps'], side: 'both', pulseTrack: 'press', pulseBase: 0.3 },
  camera: {
    dir: [0.42, 0.16, 1.0],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 0.88, drift: 0, at: 2.4, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 530 },
  stillAt: 2.4,
  props: [
    { type: 'chair', at: [0, 0, -0.02], yaw: 0, height: 0.45, width: 0.46, depth: 0.44, back: 0.36 },
    { type: 'gripHand', side: 'right' },
    { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0, 1.3, 2.4, 5.9667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.press>0.99' }, { j: 'elbow.right', min: 172, when: 'params.press>0.99' }],
    allowContact: [],
  },
};
