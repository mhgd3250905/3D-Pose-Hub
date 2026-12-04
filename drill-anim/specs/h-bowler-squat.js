// h-bowler-squat 保龄球手单腿蹲 · antigravity/fitness-b9-anti
// Standing on left leg facing +Z (+X body left), hip-hinged single-leg squat while right leg sweeps diagonally back-across behind standing leg (hovering clear of floor).
// Opposite right arm reaches down toward outside of left shin (clean clearance) as left arm sweeps smoothly back-upward, then return cleanly upright (6.0 s, f179 == f0).
import { build } from './_home-armfix-r1.mjs';
import { ez, bodyX, TH, SH } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const DEG = Math.PI / 180;

function p(t) {
  if (t < 0.25) return 0;
  if (t < 2.15) return ez((t - 0.25) / 1.90);
  if (t < 2.95) return 1;
  if (t < 5.45) return 1 - ez((t - 2.95) / 2.50);
  return 0;
}

const PY0 = 0.938, PY1 = 0.625;
const pelvis = t => {
  const u = p(t);
  return [+(0.015 + 0.032 * u).toFixed(5), +(PY0 + (PY1 - PY0) * u).toFixed(5), +(0.02 - 0.115 * u).toFixed(5)];
};

const hipsAt = t => {
  const u = p(t);
  return { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +(6 + 38 * u).toFixed(2)], [[0, 0, 1], +(2 + 3 * u).toFixed(2)]] };
};

const waistAt = t => [
  [[0, 1, 0], +(-14 * p(t)).toFixed(2)],
  [[1, 0, 0], +(3 * p(t)).toFixed(2)],
];

// Right leg sweeps diagonally behind left leg (+X, -Z) staying >= 12 cm clear above floor & well behind left calf
function sweepAnkle(t) {
  const u = p(t);
  const hip = bodyX(pelvis(t), hipsAt(t), waistAt(t)).hip('right');
  const dx = -0.05 + 0.40 * u, dy = -0.66 + 0.25 * u, dz = -0.22 - 0.36 * u;
  const ax = hip[0] + dx, ay = Math.max(0.28, hip[1] + dy), az = hip[2] + dz;
  return [+ax.toFixed(5), +ay.toFixed(5), +az.toFixed(5)];
}

const ARM_REACH = 0.472;
const hand = s => {
  if (s === 'right') {
    // Reaches downward & clearly IN FRONT of standing left shin at exact 0.472 m (~156 deg) with aligned palm/pole to keep elbowTwist small
    return {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => {
        const u = p(t);
        const S = bodyX(pelvis(t), hipsAt(t), waistAt(t)).shoulder('right');
        const dir = [0.24 * u - 0.05 * (1 - u), -0.94 + 0.32 * u, 0.20 + 0.56 * u];
        const l = Math.hypot(...dir);
        return [+(S[0] + ARM_REACH * dir[0] / l).toFixed(5), +(S[1] + ARM_REACH * dir[1] / l).toFixed(5), +(S[2] + ARM_REACH * dir[2] / l).toFixed(5)];
      },
      finger: t => {
        const u = p(t);
        const fx = 0.24 * u - 0.05 * (1 - u), fy = -0.94 + 0.32 * u, fz = 0.20 + 0.56 * u;
        const l = Math.hypot(fx, fy, fz);
        return [+(fx / l).toFixed(5), +(fy / l).toFixed(5), +(fz / l).toFixed(5)];
      },
      normal: [0.92, 0.10, -0.38],
      pole: t => {
        const u = p(t);
        const S = bodyX(pelvis(t), hipsAt(t), waistAt(t)).shoulder('right');
        return [+(S[0] - 0.22).toFixed(4), +(S[1] - 0.16).toFixed(4), +(S[2] - 0.14 + 0.12 * u).toFixed(4)];
      },
    };
  }
  // Left arm sweeps backward-upward behind torso at exact 0.472 m (~156 deg) with zero twist
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => {
      const u = p(t);
      const S = bodyX(pelvis(t), hipsAt(t), waistAt(t)).shoulder('left');
      const dir = [0.12 + 0.08 * u, -0.98 + 0.42 * u, 0.05 - 0.85 * u];
      const l = Math.hypot(...dir);
      return [+(S[0] + ARM_REACH * dir[0] / l).toFixed(5), +(S[1] + ARM_REACH * dir[1] / l).toFixed(5), +(S[2] + ARM_REACH * dir[2] / l).toFixed(5)];
    },
    finger: t => {
      const u = p(t);
      const fx = 0.12 + 0.08 * u, fy = -0.98 + 0.42 * u, fz = 0.05 - 0.85 * u;
      const l = Math.hypot(fx, fy, fz) || 1;
      return [+(fx / l).toFixed(5), +(fy / l).toFixed(5), +(fz / l).toFixed(5)];
    },
    normal: [-0.92, -0.25, -0.28],
    pole: t => {
      const u = p(t);
      const S = bodyX(pelvis(t), hipsAt(t), waistAt(t)).shoulder('left');
      return [+(S[0] + 0.22).toFixed(4), +(S[1] - 0.10).toFixed(4), +(S[2] - 0.28 - 0.05 * u).toFixed(4)];
    },
  };
};

const P = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(6 + 38 * p(t)).toFixed(2)], [[0, 0, 1], t => +(2 + 3 * p(t)).toFixed(2)]] },
  chest: {
    waist: [
      [[0, 1, 0], t => +(-14 * p(t)).toFixed(2)],
      [[1, 0, 0], t => +(3 * p(t)).toFixed(2)],
    ],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.085, 0.0], heading: 3, pitch: 0, pole: [0.10, 0.50, 0.90] },
    right: {
      mode: 'free', frame: 'world',
      ankle: sweepAnkle,
      rot: [[[1, 0, 0], t => +(26 + 16 * p(t)).toFixed(2)], [[0, 1, 0], t => +(18 * p(t)).toFixed(2)]],
      pole: t => { const u = p(t); return [+(-0.14 + 0.24 * u).toFixed(4), 0.42, 0.55]; },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { squat: p });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-bowler-squat',
  name: '保龄球手单腿蹲',
  nameEn: 'Bowler Squat',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['glute-max', 'quadriceps', 'hip-abductors'], side: 'left', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [0.42, 0.25, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 515 },
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0, 0, -0.05], size: [0.64, 1.40, 0.006], yaw: 90 }],
  keyFrames: [0.0, 1.3, 2.5, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};
