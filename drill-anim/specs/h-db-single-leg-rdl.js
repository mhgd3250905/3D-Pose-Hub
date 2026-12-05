// h-db-single-leg-rdl 单手哑铃单腿罗马尼亚硬拉 · antigravity/fitness-b10-anti
// Stance left foot planted flat (knee softly bent ~160 deg throughout).
// Contralateral right hand holds dumbbell hanging straight down under gravity; trunk + straight right leg (>= 172 deg) form a collinear line to near horizontal (6.0 s, f179 == f0).
import { build, sg, r4, REST, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, bodyX, reach, add, sub, mul, dot, nrm, cross } from './_fb4a-body.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';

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
function hingeP(t) {
  if (t < 0.30) return 0;
  if (t < 2.20) return ez((t - 0.30) / 1.90);
  if (t < 2.85) return 1;
  if (t < 4.75) return 1 - ez((t - 2.85) / 1.90);
  return 0;
}

const FOOT_LX = 0.085, FOOT_LZ = 0.0;
const ANKLE_L = [FOOT_LX, 0.0894, FOOT_LZ];
const STANCE_R = reach(TH, SH, 156.0); // yields ~160 deg stance knee under V5 skin/solver

const LEAN0 = 10.0, LEAN1 = 80.0; // upright 10 deg start, 80 deg near-horizontal peak
const leanAt = t => LEAN0 + (LEAN1 - LEAN0) * hingeP(t);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt(t)]] });
const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt]] };

// Solve pelvis [0, py, pz] so distance(hipL, ANKLE_L) == STANCE_R with slight rearward shift (-0.11 * p) as hips hinge
function pelvisAt(t) {
  const q = hingeP(t);
  const pz = -0.11 * q;
  const h = hipsAt(t);
  const dHip0 = bodyX([0, 0, pz], h, []).hip('left'); // hipL relative to [0,0,pz]
  const dx = dHip0[0] - ANKLE_L[0], dz = dHip0[2] - ANKLE_L[2];
  const dyNeed = Math.sqrt(Math.max(0.01, STANCE_R * STANCE_R - dx * dx - dz * dz));
  const py = ANKLE_L[1] + dyNeed - dHip0[1];
  return [+(-0.005 * q).toFixed(5), +py.toFixed(5), +pz.toFixed(5)];
}

// Right arm hangs vertically down from world right shoulder, elbow straight (174.5 deg), native hand aligned so handle +Z points +X (thumb inward)
const dbArmRight = t => {
  const P0 = pelvisAt(t), h = hipsAt(t);
  const SR = bodyX(P0, h, []).shoulder('right');
  const u = nrm([-0.06, -1.0, 0.06]);
  const f = nrm([-0.06, -1.0, 0.14]); // slight elbow angle ~175 deg so arm is straight without hitting 180 clamp
  const E = add(SR, mul(u, UA));
  const W = add(E, mul(f, FA));
  const pole = add(E, [0.15, 0.05, -0.35]);
  return { wrist: r4(W), finger: r4(f), normal: [0, 0, -1], poleUp: r4(pole) };
};

// Free left arm abducts slightly outward & softly backward as counterbalance
const freeArmLeft = t => {
  const P0 = pelvisAt(t), h = hipsAt(t), q = hingeP(t);
  const SL = bodyX(P0, h, []).shoulder('left');
  const u = nrm([0.38 + 0.18 * q, -0.90, -0.15 - 0.10 * q]);
  const f = nrm([0.34 + 0.16 * q, -0.88, -0.05 - 0.08 * q]);
  const W = add(add(SL, mul(u, UA)), mul(f, FA));
  const pole = add(add(SL, mul(u, UA)), [0.22, 0.10, -0.30]);
  return { wrist: r4(W), finger: r4(f), normal: r4(nrm([-0.85, -0.35, 0.1])), poleUp: r4(pole) };
};

// Rear right leg: extended 24 deg behind pelvis at start so right toe hovers cleanly off floor (+60mm), merging smoothly to 0 deg (collinear with trunk!) at peak hinge
const R_LEG = reach(TH, SH, 175.0);
const rearHipExt = t => 24.0 * (1 - hingeP(t));
const rearAnkleAt = t => {
  const hr = REST.hip('right');
  const th = rearHipExt(t) * DEG;
  return r4([hr[0], hr[1] - R_LEG * Math.cos(th), hr[2] - R_LEG * Math.sin(th)]);
};

const P = build(DUR, {
  pelvis: pelvisAt,
  hips: HIPS,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => dbArmRight(t).wrist,
      finger: t => dbArmRight(t).finger,
      normal: t => dbArmRight(t).normal,
      poleUp: t => dbArmRight(t).poleUp,
    },
    left: {
      mode: 'free', frame: 'world', relax: 0.4,
      wrist: t => freeArmLeft(t).wrist,
      finger: t => freeArmLeft(t).finger,
      normal: t => freeArmLeft(t).normal,
      poleUp: t => freeArmLeft(t).poleUp,
    },
  },
  feet: {
    left: { mode: 'floor', at: [FOOT_LX, FOOT_LZ], heading: 4, pitch: 0, poleLow: [FOOT_LX + 0.06, 0.50, 1.0] },
    right: {
      mode: 'free', frame: 'hips',
      ankle: rearAnkleAt,
      rot: [[[1, 0, 0], t => -6 - rearHipExt(t)]], // keep foot athletic ~perpendicular to shin, well above mat at start
      poleLow: [-0.10, -0.30, 1.0],
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hinge: hingeP });

export default {
  id: 'h-db-single-leg-rdl',
  name: '单手哑铃单腿罗马尼亚硬拉',
  nameEn: 'Single-Arm Dumbbell Single-Leg RDL',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 }, scapulaShift: true, groundShadow: false },
  v5r2: { hands: { left: perFrame(DUR, () => SHAPES.rest) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glute-max'], side: 'left', pulseTrack: 'hinge', pulseBase: 0.3 },
  camera: {
    dir: [-1, 0.18, 0.35],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'rightElbow'],
    pad: 0.15, k: 0.90, drift: 0, at: 2.5, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 2.5,
  props: [
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', offset: [-0.09564, -0.02992, 0.0205], rot: [[[0, 1, 0], -90]] },
  ],
  keyFrames: [0, 1.3, 2.5, 5.9667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
