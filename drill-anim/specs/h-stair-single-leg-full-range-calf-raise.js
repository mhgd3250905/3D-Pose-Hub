import { build, DEG, keys, rot, SH, TH } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.35, 0], [1.7, 1], [2.1, 1], [3.7, 0],
  [4.35, 0], [5.7, 1], [6.1, 1], [7.7, 0]], duration);
const rise = 0.175;
const treadDepth = 0.300;
const lip = 0.103;
const pitch = t => -11 + 37 * lift(t);
const side = [1, 0, 0];
const soleY = -0.0838;
const toeSole = [0, -0.0823, 0.2254];
function workingAnkle(t) {
  const angle = pitch(t);
  const radians = angle * DEG;
  const z = 0.167 - rot([0, soleY, 0.165], side, angle)[2];
  // Use the two measured support extremes of the rigid V5 outsole. At a
  // lowered heel the lip supports the forefoot. At top the toe takes over.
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
const railX = 0.307;
const railHoldZ = 0.207;
const railEndZ = 0.720;
const railEndY = 1.422;
const railHeight = 0.041;
const railTop = railEndY + (railHoldZ - railEndZ) * Math.tan(railAngle * DEG)
  + railHeight / Math.cos(railAngle * DEG);
const railPalm = {
  mode: 'free', frame: 'world', wrist: [railX, railTop + 0.005, railHoldZ - 0.053],
  finger: [0, Math.sin(railAngle * DEG), Math.cos(railAngle * DEG)],
  normal: [0, -Math.cos(railAngle * DEG), Math.sin(railAngle * DEG)],
  pole: [0.564, 1.12, -0.035], relax: 0,
};

const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: {
    left: railPalm,
    right: { mode: 'free', frame: 'chest', wrist: [-0.270, 0.940, 0.030], finger: [0.05, -1, 0.12],
      normal: [1, 0.04, 0.02], poleUp: [-0.42, 1.15, -0.20], relax: 1 },
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: workingAnkle, rot: [[side, pitch]],
      pole: t => [-0.111, 0.65 + 0.14 * lift(t), 0.93 + workingAnkle(t)[2]] },
    left: { mode: 'free', frame: 'world',
      ankle: t => [0.102, workingAnkle(t)[1] + 0.083, workingAnkle(t)[2] - 0.157],
      rot: [[[0, 1, 0], 5], [side, 5]], pole: [0.159, 0.61, 0.73] },
  },
  constraints: [], solve: { vars: [] },
}, { lift });

const tread = i => ({ type: 'wall', yaw: 180, at: [0.022, 0, lip + i * treadDepth],
  size: [0.59, rise * (i + 1), treadDepth], base: '#897866', rimK: 0 });
const post = (z, y) => ({ type: 'wall', at: [railX, y, z],
  size: [0.031, railEndY + (z - railEndZ) * Math.tan(railAngle * DEG) - y, 0.032],
  base: '#594d43', rimK: 0.12 });
const props = [tread(0), tread(1), tread(2),
  post(0.255, rise), post(0.612, 2 * rise),
  { type: 'wall', at: [railX, railEndY, railEndZ], rot: [[side, -railAngle]],
    size: [0.055, railHeight, 0.659], base: '#68574a', rimK: 0.0 }];

export default {
  id: 'h-stair-single-leg-full-range-calf-raise', name: '扶栏台阶单腿全幅提踵',
  nameEn: 'Handrail-Assisted Full-Range Single-Leg Calf Raise', sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false,
  v5: { groundShadow: false },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['calves'], side: 'right', pulseTrack: 'lift', pulseBase: 0.30 },
  camera: { dir: [-1, 0.10, -0.33], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.25, at: 1.9, drift: 0, fitTimeline: true },
  stillAt: 1.9, keyFrames: [0, 0.35, 1.02, 1.9, 2.9, 3.7, 5.9, 7.7, 8],
  frame: { mode: 'fit', width: 880, height: 880, cx: 512, cy: 512 },
  props, qa: { pins: [{ c: 'handL', when: 'always' }], allowContact: [] },
};
