// h-rock-to-stand 滚背起立（Rock to Stand / Deck Squat） · antigravity/fitness-r14-anti
// Stand in middle of mat (knee >= 172 deg) -> deep squat & sit onto mat -> tuck and roll backward onto scapulae
// (knees near chest, arms reaching forward, head OFF mat) -> rock forward onto planted feet -> stand straight up
// without hands touching floor or legs (feet return to exact starting spot, f179 == f0). 6.0 s (180 frames, 1 full rep).
// Rolling physics calibrated from h-rolling-like-a-ball (no-slip convex back roll with HC_T support-height integral).
import { build, REST, UA, FA, leg, sg, r4, DEG } from './_home-armfix-r1.mjs';
import { add, mul, nrm, ez, reach, lerp } from './_fb3h-body.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const D2R = Math.PI / 180;
const FX = 0.145, FZ = 0.34, ANK_Y = 0.084; // standing/squat planted foot anchor on mat
const PB = -62, PR = -124;                // seated-tuck pitch -> deepest scapular back-roll pitch (head cleanly off mat)
const CREL = [0, 0.16, 0.08];
const Z0 = -0.06;

// V5 measured support-height table calibrated on coach-v3r3-wristfix so rolling back hugs +1..+5 mm on mat with 0 penetration
const HC_T = [
  [-55.0, 0.2870], [-62.0, 0.2800], [-69.0, 0.2675], [-76.0, 0.2550], [-83.0, 0.2400],
  [-90.0, 0.2230], [-97.0, 0.2060], [-104.0, 0.1875], [-111.0, 0.1685], [-118.0, 0.1490],
  [-125.0, 0.1550], [-132.0, 0.1720],
];
const interp = (T, x) => {
  const s = [...T].sort((a, b) => a[0] - b[0]);
  if (x <= s[0][0]) return s[0][1];
  for (let i = 1; i < s.length; i++) {
    if (x <= s[i][0]) {
      const u = (x - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
      return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * u;
    }
  }
  return s[s.length - 1][1];
};
const rx = (v, a) => {
  const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
};
const zC = p => {
  const n = 48;
  let z = 0;
  for (let i = 0; i < n; i++) {
    const a = PB + (p - PB) * (i + 0.5) / n;
    z += interp(HC_T, a);
  }
  return z * (p - PB) / n * DEG;
};
const rollPelvis = p => {
  const C = [0, interp(HC_T, p), zC(p) + Z0];
  const d = rx(CREL.map(x => -x), p);
  return C.map((x, i) => x + d[i]);
};

// Tucked leg geometry in hips frame (wider stance +-0.165 m so knees & arms clear torso cleanly)
const HIPF = 104, KNEE_TUCK = 128;
const tuckAnkleWorld = (side, p) => {
  const g = leg(side, HIPF, KNEE_TUCK);
  const rel = [g.ankle[0] - REST.pelvis[0] + sg(side) * 0.08, g.ankle[1] - REST.pelvis[1], g.ankle[2] - REST.pelvis[2]];
  const P = rollPelvis(p);
  const r = rx(rel, p);
  return P.map((x, i) => x + r[i]);
};
const tuckPoleWorld = (side, p) => {
  const P = rollPelvis(p);
  const rel = [sg(side) * 0.22, 0.35, 0.70];
  const r = rx(rel, p);
  return P.map((x, i) => x + r[i]);
};

// Keyframe state table: STAND -> SQUAT -> SIT -> ROLL -> SIT -> SQUAT -> STAND
const KT = [
  [0.00, 'STAND'], [0.45, 'STAND'], [1.45, 'SQUAT'], [2.05, 'SIT'],
  [2.85, 'ROLL'], [3.15, 'ROLL'], [3.95, 'SIT'], [4.55, 'SQUAT'],
  [5.50, 'STAND'], [6.00, 'STAND'],
];

const ST = {
  STAND: {
    P: [0, 0.9545, FZ - 0.015], phi: 0, thor: 0, arm: 14, armOut: 0.16, headPitch: 0,
    ankL: [FX, ANK_Y, FZ], ankR: [-FX, ANK_Y, FZ],
    footPitch: 0, footYaw: 8,
    poleL: [FX + 0.04, 0.52, FZ + 0.60], poleR: [-FX - 0.04, 0.52, FZ + 0.60],
  },
  SQUAT: {
    P: [0, 0.36, 0.06], phi: 24, thor: 12, arm: 100, armOut: 0.28, headPitch: 4,
    ankL: [FX, ANK_Y, FZ], ankR: [-FX, ANK_Y, FZ],
    footPitch: 0, footYaw: 8,
    poleL: [FX + 0.10, 0.45, FZ + 0.60], poleR: [-FX - 0.10, 0.45, FZ + 0.60],
  },
  SIT: {
    P: rollPelvis(PB), phi: PB, thor: 34, arm: 104, armOut: 0.34, headPitch: 20,
    ankL: tuckAnkleWorld('left', PB), ankR: tuckAnkleWorld('right', PB),
    footPitch: PB - (HIPF - KNEE_TUCK) + 18, footYaw: 6,
    poleL: tuckPoleWorld('left', PB), poleR: tuckPoleWorld('right', PB),
  },
  ROLL: {
    P: rollPelvis(PR), phi: PR, thor: 42, arm: 104, armOut: 0.34, headPitch: 30,
    ankL: tuckAnkleWorld('left', PR), ankR: tuckAnkleWorld('right', PR),
    footPitch: PR - (HIPF - KNEE_TUCK) + 18, footYaw: 6,
    poleL: tuckPoleWorld('left', PR), poleR: tuckPoleWorld('right', PR),
  },
};

function seg(t) {
  t = ((t % DUR) + DUR) % DUR;
  for (let i = 0; i < KT.length - 1; i++) {
    const [ta, a] = KT[i], [tb, b] = KT[i + 1];
    if (t >= ta && t <= tb) return { na: a, nb: b, a: ST[a], b: ST[b], s: ez((t - ta) / Math.max(tb - ta, 1e-6)) };
  }
  return { na: 'STAND', nb: 'STAND', a: ST.STAND, b: ST.STAND, s: 0 };
}

function stateAt(t) {
  const { na, nb, a, b, s } = seg(t);
  const rolling = (na === 'SIT' && nb === 'ROLL') || (na === 'ROLL' && nb === 'SIT') || (na === 'ROLL' && nb === 'ROLL');
  const phi = a.phi + (b.phi - a.phi) * s;
  const P = rolling ? rollPelvis(phi) : lerp(a.P, b.P, s);
  const ankL = rolling ? tuckAnkleWorld('left', phi) : lerp(a.ankL, b.ankL, s);
  const ankR = rolling ? tuckAnkleWorld('right', phi) : lerp(a.ankR, b.ankR, s);
  if (!rolling && ((na === 'SQUAT' && nb === 'SIT') || (na === 'SIT' && nb === 'SQUAT'))) {
    // Gentle arc during squat <-> sit transition so heels & glutes never dip below mat
    const arc = Math.sin(Math.PI * s);
    P[1] += 0.018 * arc;
    ankL[1] += 0.045 * arc;
    ankR[1] += 0.045 * arc;
  }
  const poleL = rolling ? tuckPoleWorld('left', phi) : lerp(a.poleL, b.poleL, s);
  const poleR = rolling ? tuckPoleWorld('right', phi) : lerp(a.poleR, b.poleR, s);
  return {
    P, phi,
    thor: a.thor + (b.thor - a.thor) * s,
    arm: a.arm + (b.arm - a.arm) * s,
    armOut: a.armOut + (b.armOut - a.armOut) * s,
    headPitch: a.headPitch + (b.headPitch - a.headPitch) * s,
    ankL, ankR, poleL, poleR,
    footPitch: a.footPitch + (b.footPitch - a.footPitch) * s,
    footYaw: a.footYaw + (b.footYaw - a.footYaw) * s,
  };
}

// Forward-reaching arms in chest frame (hands clear of knees and mat throughout)
const RA = reach(UA, FA, 166);
function armAt(t, side) {
  const st = stateAt(t), g = sg(side), f = st.arm * D2R;
  const d = nrm([g * st.armOut, -Math.cos(f), Math.sin(f)]);
  const S = REST.shoulder(side), W = add(S, mul(d, RA));
  // Palms face inward toward midline during forward reach
  const n0 = [-g, 0, 0];
  const n = nrm([n0[0] - d[0] * (n0[0] * d[0]), -d[1] * (n0[0] * d[0]), -d[2] * (n0[0] * d[0])]);
  const pole = add(add(S, mul(d, UA)), [g * 0.32, -0.14, -0.04]);
  return { W, finger: d, normal: n, pole };
}

const C = build(DUR, {
  pelvis: t => r4(stateAt(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +stateAt(t).phi.toFixed(3)]] },
  chest: {
    waist: [[[1, 0, 0], t => +stateAt(t).thor.toFixed(3)]],
  },
  hands: Object.fromEntries(['left', 'right'].map(side => [side, {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => r4(armAt(t, side).W),
    finger: t => r4(armAt(t, side).finger),
    normal: t => r4(armAt(t, side).normal),
    poleUp: t => r4(armAt(t, side).pole),
  }])),
  feet: Object.fromEntries(['left', 'right'].map(side => [side, {
    mode: 'free', frame: 'world',
    ankle: t => r4(side === 'left' ? stateAt(t).ankL : stateAt(t).ankR),
    rot: [
      [[0, 1, 0], t => +(side === 'left' ? -stateAt(t).footYaw : stateAt(t).footYaw).toFixed(3)],
      [[1, 0, 0], t => +stateAt(t).footPitch.toFixed(3)],
    ],
    pole: t => r4(side === 'left' ? stateAt(t).poleL : stateAt(t).poleR),
  }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, {
  roll: t => Math.max(0, Math.min(1, -stateAt(t).phi / 132)),
});

const headTrack = perFrame(DUR, t => [+stateAt(t).headPitch.toFixed(2), 0, 0]);

export default {
  id: 'h-rock-to-stand',
  name: '滚背起立',
  nameEn: 'Rock to Stand',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false },
  v5r2: { fps: 30, head: headTrack },
  timeline: { duration: DUR, tracks: C.tracks },
  pose: { base: C.base, deltas: C.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'abs'], side: 'both', pulseTrack: 'roll', pulseBase: 0.30 },
  camera: {
    dir: [0.92, 0.24, 0.36],
    fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.14, k: 0.94, drift: 0, at: 3.00, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 920, height: 800, cx: 512, cy: 540 },
  stillAt: 3.00,
  props: [{ type: 'mat', at: [0, 0, -0.10], yaw: 90, size: [1.90, 0.78, 0.006] }],
  keyFrames: [0.0, 1.45, 3.00, 4.55],
  qa: {
    pins: [
      { c: 'footL', when: 't<=1.45 || t>=4.55' },
      { c: 'footR', when: 't<=1.45 || t>=4.55' },
    ],
    straight: [
      { j: 'knee.left', min: 172, when: 't<=0.45 || t>=5.50' },
      { j: 'knee.right', min: 172, when: 't<=0.45 || t>=5.50' },
    ],
    allowContact: ['footL|mat', 'footR|mat'],
  },
};
