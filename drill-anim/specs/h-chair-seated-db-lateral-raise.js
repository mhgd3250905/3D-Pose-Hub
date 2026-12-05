// h-chair-seated-db-lateral-raise 椅坐双哑铃侧平举 · antigravity/fitness-b11-anti
// Seated upright on chair (seat height 0.45 m, feet planted flat on floor).
// Dumbbells start hanging outside thighs/chair with constant soft elbow bend (~160-165 deg), raise smoothly in scapular plane to shoulder height, pause, and lower (6.5 s / 195 f, 0.50 s static neutral head/tail).
import { build, sg, r4, REST, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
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

const DUR = 6.5;
const PLANE = 20, TH0 = 24, TH1 = 98, ELB = 18; // raise to shoulder height (hands & elbows level with shoulders), constant soft elbow bend (~165 deg V5)
function raiseP(t) {
  if (t < 0.50) return 0;
  if (t < 2.25) return ez((t - 0.50) / 1.75);
  if (t < 3.05) return 1;
  if (t < 5.35) return 1 - ez((t - 3.05) / 2.30);
  return 0;
}

const arm = (side, t) => {
  const S = REST.shoulder(side);
  const down = [0, -1, 0];
  const out = [sg(side) * Math.cos(PLANE * DEG), 0, Math.sin(PLANE * DEG)];
  const dirAt = a => add(mul(down, Math.cos(a * DEG)), mul(out, Math.sin(a * DEG)));
  const th = TH0 + (TH1 - TH0) * raiseP(t);
  const E = add(S, mul(dirAt(th), UA));
  const f = dirAt(th - ELB); // constant elbow bend keeps forearm slightly angled below upper arm
  return { S, E, f };
};

const dbHand = side => {
  // horizontal axis perpendicular to the scapular plane keeps dumbbells dead level at shoulder height (zero nose-up pitch)
  const horizAxis = [-sg(side) * Math.sin(PLANE * DEG), 0, Math.cos(PLANE * DEG)];
  const g = t => { const A = arm(side, t); return dbGrip(side, A.E, A.f, horizAxis); };
  const pole = t => {
    const A = arm(side, t), W = add(A.E, mul(A.f, FA));
    const bi = nrm(sub(A.E, mul(add(A.S, W), 0.5)));
    return r4(add(A.E, add(mul(bi, 0.32), [0, 0, -0.06])));
  };
  return {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => g(t).wrist,
    finger: t => g(t).finger,
    normal: t => g(t).normal,
    poleUp: pole,
  };
};

// Chair seat top 0.45 m (PEL.y = 0.594 rests thighs cleanly on seat), backrest behind torso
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
}, { raise: raiseP });

export default {
  id: 'h-chair-seated-db-lateral-raise',
  name: '椅坐双哑铃侧平举',
  nameEn: 'Chair Seated Dumbbell Lateral Raise',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], scapulaShift: true, groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids'], side: 'both', pulseTrack: 'raise', pulseBase: 0.3 },
  camera: {
    dir: [0.35, 0.16, 1.0],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.15, k: 0.88, drift: 0, at: 2.65, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 530 },
  stillAt: 2.65,
  props: [
    { type: 'chair', at: [0, 0, -0.02], yaw: 0, height: 0.45, width: 0.46, depth: 0.44, back: 0.36 },
    { type: 'gripHand', side: 'right' },
    { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0, 1.4, 2.65, 6.4667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};
