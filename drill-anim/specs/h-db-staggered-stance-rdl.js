// h-db-staggered-stance-rdl 错步哑铃罗马尼亚硬拉 · antigravity/fitness-b11-anti
// Staggered (kickstand / B-stance) RDL: front left foot planted flat (knee softly bent ~160 deg), rear right heel raised with forefoot lightly touching floor.
// Both hands hold dumbbells hanging straight down; hinge at hips with flat back until dumbbells reach mid-shin height, pause, drive hips back up (6.5 s / 195 f, 0.50 s static neutral head/tail).
import { build, sg, r4, REST, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, bodyX, reach, add, sub, mul, dot, nrm, cross } from './_fb4a-body.mjs';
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
function hingeP(t) {
  if (t < 0.50) return 0;
  if (t < 2.40) return ez((t - 0.50) / 1.90);
  if (t < 3.15) return 1;
  if (t < 5.45) return 1 - ez((t - 3.15) / 2.30);
  return 0;
}

const FOOT_LX = 0.105, FOOT_LZ = 0.08;
const FOOT_RX = -0.115, FOOT_RZ = -0.14; // compact B-stance kickstand: rear forefoot aligns just behind front heel, knee stays forward under hip
const ANKLE_L = [FOOT_LX, 0.0894, FOOT_LZ];
const STANCE_R = reach(TH, SH, 156.0); // yields ~159-160 deg soft front knee

const LEAN0 = 8.0, LEAN1 = 74.0; // upright 8 deg -> flat-back hinge 74 deg (dumbbells at mid-shin)
const leanAt = t => LEAN0 + (LEAN1 - LEAN0) * hingeP(t);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt(t)]] });
const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt]] };

function pelvisAt(t) {
  const q = hingeP(t);
  const pz = -0.02 - 0.16 * q; // hips push back smoothly during hinge
  const h = hipsAt(t);
  const dHip0 = bodyX([0, 0, pz], h, []).hip('left');
  const dx = dHip0[0] - ANKLE_L[0], dz = dHip0[2] - ANKLE_L[2];
  const dyNeed = Math.sqrt(Math.max(0.01, STANCE_R * STANCE_R - dx * dx - dz * dz));
  const py = ANKLE_L[1] + dyNeed - dHip0[1];
  return [0, +py.toFixed(5), +pz.toFixed(5)];
}

// Both arms hang in front of thighs when standing (zero plate/thigh clipping) and plumb down to mid-shin at peak hinge;
// pure horizontal X handle axis keeps dumbbells level throughout
const dbHand = side => {
  const arm = t => {
    const q = hingeP(t);
    const P0 = pelvisAt(t), h = hipsAt(t);
    const S = bodyX(P0, h, []).shoulder(side);
    const u = nrm([sg(side) * 0.09, -1.0, 0.22 * (1 - q) + 0.04 * q]);
    const f = nrm([sg(side) * 0.06, -1.0, 0.34 * (1 - q) + 0.18 * q]);
    const E = add(S, mul(u, UA));
    const med = [-sg(side), 0, 0]; // pure horizontal handle axis perpendicular to YZ forearm plane -> level dumbbells
    const pole = add(E, [sg(side) * 0.10, 0.04, -0.35]);
    return { E, f, med, pole };
  };
  const g = t => { const A = arm(t); return dbGrip(side, A.E, A.f, A.med); };
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => g(t).wrist,
    finger: t => g(t).finger,
    normal: t => g(t).normal,
    poleUp: t => r4(arm(t).pole),
  };
};

const P = build(DUR, {
  pelvis: pelvisAt,
  hips: HIPS,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: dbHand('left'), right: dbHand('right') },
  feet: {
    left: { mode: 'floor', at: [FOOT_LX, FOOT_LZ], heading: 4, pitch: 0, pole: [FOOT_LX + 0.04, 0.50, 1.0] },
    right: { mode: 'floor', at: [FOOT_RX, FOOT_RZ], heading: -4, pitch: 34, pole: [FOOT_RX - 0.02, 0.48, 1.15] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hinge: hingeP });

export default {
  id: 'h-db-staggered-stance-rdl',
  name: '错步哑铃罗马尼亚硬拉',
  nameEn: 'Staggered-Stance Dumbbell RDL',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], scapulaShift: true, groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glute-max'], side: 'left', pulseTrack: 'hinge', pulseBase: 0.3 },
  camera: {
    dir: [-0.95, 0.16, 0.42],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.15, k: 0.90, drift: 0, at: 2.75, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 2.75,
  props: [
    { type: 'gripHand', side: 'right' },
    { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0, 1.45, 2.75, 6.4667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 170 }, { j: 'elbow.right', min: 170 }],
    allowContact: [],
  },
};
