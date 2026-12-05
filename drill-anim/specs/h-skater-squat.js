// h-skater-squat 滑冰者单腿蹲 · antigravity/fitness-b9-anti
// Standing on left foot facing +Z (+X body left), right leg bent behind with knee/foot hovering cleanly off the floor (never touching mat).
// Single-leg squat down (~86 deg left knee, hips back, arms forward at shoulder level as counterweight), brief hold, return cleanly (6.0 s, f179 == f0).
import { build, armWrist, armDir } from './_home-armfix-r1.mjs';
import { ez, bodyX, reach, TH, SH } from './_fb4a-body.mjs';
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

const PY0 = 0.938, PY1 = 0.595;
const pelvis = t => {
  const u = p(t);
  return [+(0.015 + 0.022 * u).toFixed(5), +(PY0 + (PY1 - PY0) * u).toFixed(5), +(0.02 - 0.115 * u).toFixed(5)];
};

const hipsAt = t => {
  const u = p(t);
  return { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +(8 + 30 * u).toFixed(2)], [[0, 0, 1], 2]] };
};

// Rear right leg stays hovering cleanly off the floor with ~95 deg knee flexion (trailing knee hangs ~14 cm above mat at bottom)
function rearAnkle(t) {
  const u = p(t);
  const hip = bodyX(pelvis(t), hipsAt(t), []).hip('right');
  // At u=0 upright: right thigh hangs slightly back (-20 deg from down), knee ~85 deg, foot ~20 cm above ground
  // At u=1 bottom: hip lower (~0.54 m), thigh angles slightly back/down (-12 deg), knee stays ~0.16 m high, ankle ~[-0.08, 0.28, -0.45]
  const kx = hip[0] - 0.015, ky = hip[1] - TH * Math.cos((16 - 4 * u) * DEG), kz = hip[2] - TH * Math.sin((16 - 4 * u) * DEG);
  const shinPitch = (115 - 8 * u) * DEG; // from knee back toward tucked heel
  const ax = kx, ay = Math.max(0.29, ky + SH * Math.cos(shinPitch)), az = kz - SH * Math.sin(shinPitch);
  return [+ax.toFixed(5), +ay.toFixed(5), +az.toFixed(5)];
}

const hand = s => {
  const sg = s === 'left' ? 1 : -1;
  const phi = t => 14 + 66 * p(t);
  return {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => armWrist(s, phi(t), 12, 0.478).map(v => +v.toFixed(5)),
    finger: t => armDir(s, phi(t), 12).map(v => +v.toFixed(5)),
    normal: [-sg, 0, 0],
    poleUp: [sg * 0.45, 0.90, -0.25],
  };
};

const P = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(8 + 30 * p(t)).toFixed(2)], [[0, 0, 1], 2]] },
  chest: { waist: [[[1, 0, 0], t => +(-6 * p(t)).toFixed(2)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.085, 0.0], heading: 4, pitch: 0, pole: [0.11, 0.50, 0.90] },
    right: {
      mode: 'free', frame: 'world',
      ankle: rearAnkle,
      rot: [[[1, 0, 0], t => +(42 + 16 * p(t)).toFixed(2)]],
      pole: [-0.08, 0.45, 0.55],
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { squat: p });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-skater-squat',
  name: '滑冰者单腿蹲',
  nameEn: 'Skater Squat',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'left', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [-0.82, 0.24, 0.65], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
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
