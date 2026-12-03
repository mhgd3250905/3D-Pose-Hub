import { add, build, DEG, keys, mul, rot, SH, sub, TH } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.35, 0], [1.7, 1], [2.1, 1], [3.7, 0],
  [4.35, 0], [5.7, 1], [6.1, 1], [7.7, 0]], duration);
const rise = 0.175;
const treadDepth = 0.300;
const lip = 0.103;
const side = [1, 0, 0];
const soleY = -0.0838;
const toeSole = [0, -0.0823, 0.2254];
const bottomPitch = -20;
const topPitch = 18;
const pitch = t => bottomPitch + (topPitch - bottomPitch) * lift(t);

function workingAnkle(t) {
  const angle = pitch(t);
  const radians = angle * DEG;
  const z = 0.167 - rot([0, soleY, 0.165], side, angle)[2];
  // Keep the authored forefoot anchor fixed in x/z. The V5 outsole rolls
  // between the stationary tread lip and the distal end of the forefoot.
  const lipLocalZ = (lip - 0.001 - z - Math.sin(radians) * soleY) / Math.cos(radians);
  const reach = [[0, soleY, lipLocalZ], [0, soleY, 0.219], toeSole];
  const surfaceY = Math.min(...reach.map(point => rot(point, side, angle)[1]));
  return [-0.103, rise + 0.0006 - surfaceY, z];
}

function pelvis(t) {
  const a = workingAnkle(t);
  const x = -0.101;
  const dz = 0.116;
  const dx = x - 0.081543 - a[0];
  const flexion = 7 * DEG;
  const lengthSquared = TH ** 2 + SH ** 2 + 2 * TH * SH * Math.cos(flexion);
  return [x, a[1] + 0.047590 + Math.sqrt(lengthSquared - dx ** 2 - dz ** 2), a[2] + dz];
}

const railAngle = 27;
const railRadians = railAngle * DEG;
const railAxis = [0, Math.sin(railRadians), Math.cos(railRadians)];
const railUp = [0, Math.cos(railRadians), -Math.sin(railRadians)];
const gripCenter = [0.409, 1.323, 0.365];
const railLength = 0.69;
const roll = -18 * DEG;
const handX = add(mul(side, Math.cos(roll)), mul(railUp, Math.sin(roll)));
const handY = add(mul(side, -Math.sin(roll)), mul(railUp, Math.cos(roll)));
const placeHand = ([x, y, z]) => add(add(mul(handX, x), mul(handY, y)), mul(railAxis, z));
// The existing V5 wrapped native left hand is rigid about this local handle.
// Its hand-frame center and shaft radius are calibrated against the same
// wristfix model as the seated offset-grip wrist action.
const railHand = {
  mode: 'free', frame: 'world',
  wrist: sub(gripCenter, placeHand([0.085, -0.0265, 0])),
  finger: placeHand([0.98253144, 0.05483374, 0.17783482]),
  normal: placeHand([0.06068526, -0.99777448, -0.02762938]),
  pole: [0.055, 1.330, 0.448], elbowTwist: 24, relax: 0,
};

const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: {
    left: railHand,
    right: { mode: 'free', frame: 'chest', wrist: [-0.270, 0.940, 0.030], finger: [0.05, -1, 0.12],
      normal: [1, 0.04, 0.02], poleUp: [-0.42, 1.15, -0.20], relax: 1 },
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: workingAnkle, rot: [[side, pitch]],
      pole: t => [-0.111, 0.65 + 0.14 * lift(t), 0.93 + workingAnkle(t)[2]] },
    left: { mode: 'free', frame: 'world',
      ankle: t => [0.102, workingAnkle(t)[1] + 0.130, workingAnkle(t)[2] - 0.195],
      rot: [[[0, 1, 0], 5], [side, 5]], pole: [0.159, 0.61, 0.73] },
  },
  constraints: [], solve: { vars: [] },
}, { lift });

const tread = i => ({ type: 'wall', yaw: 180, at: [0.045, 0, lip + i * treadDepth],
  size: [0.84, rise * (i + 1), treadDepth], base: '#897866', rimK: 0 });
function post(z, y) {
  const railY = gripCenter[1] + (z - gripCenter[2]) * Math.tan(railRadians);
  return { type: 'wall', at: [gripCenter[0], y, z + 0.016],
    size: [0.034, railY - y - 0.009, 0.032], base: '#594d43', rimK: 0.12 };
}

const railBottom = { type: 'anchor', name: 'stair-rail-bottom', at: sub(gripCenter, mul(railAxis, railLength / 2)) };
const railTop = { type: 'anchor', name: 'stair-rail-top', at: add(gripCenter, mul(railAxis, railLength / 2)) };
const rail = { type: 'cable', from: railBottom.name, to: railTop.name, r: 0.0148, colour: '#68574a' };
const props = [tread(0), tread(1), tread(2),
  post(0.235, rise), post(0.580, 2 * rise), railBottom, railTop, rail];

export default {
  id: 'h-stair-single-leg-full-range-calf-raise-r2', name: '扶栏台阶单腿全幅提踵',
  nameEn: 'Handrail-Assisted Full-Range Single-Leg Calf Raise', sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false,
  v5: { groundShadow: false, grip: { side: 'left', r: 0.01675 } },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['calves'], side: 'right', pulseTrack: 'lift', pulseBase: 0.30 },
  camera: { dir: [0.92, 0.17, -0.65], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.29, at: 1.9, drift: 0, fitTimeline: true },
  stillAt: 1.9, keyFrames: [0, 0.35, 1.02, 1.9, 2.9, 3.7, 5.9, 7.7, 8],
  frame: { mode: 'fit', width: 880, height: 880, cx: 512, cy: 512 },
  props, qa: { pins: [{ c: 'handL', when: 'always' }], allowContact: [] },
};
