import { build, keys, DEG, REST } from './_home-armfix-r1.mjs';
import { gripPose } from '../lib/grip.mjs';

export const duration = 8;
export const bar = { y: 0.77, z: -0.02, width: 1.12, handX: 0.221, palm: [0, 0.33513, -0.94217] };
export const heel = { x: 0.083, z: 0.99, pitch: -21 };
const pull = keys([[0, 0], [0.45, 0], [1.65, 1], [2.02, 1], [3.66, 0],
  [4.45, 0], [5.65, 1], [6.02, 1], [7.66, 0]], duration);

// The ankle and heel stay planted. Angle changes rotate the nearly rigid ankle-to-hip chain.
const upAngle = t => (8.3 + 12.6 * pull(t)) * DEG;
const up = t => [0, Math.sin(upAngle(t)), -Math.cos(upAngle(t))];
const front = t => [0, Math.cos(upAngle(t)), Math.sin(upAngle(t))];
const hipDrop = REST.pelvis[1] - REST.hip('left')[1];
const hipSetback = REST.pelvis[2] - REST.hip('left')[2];
const hipToAnkle = 0.8256;
const heelPivotAnkleY = 0.09432;
const pelvis = t => [0,
  heelPivotAnkleY + (hipToAnkle + hipDrop) * up(t)[1] + hipSetback * front(t)[1],
  heel.z + (hipToAnkle + hipDrop) * up(t)[2] + hipSetback * front(t)[2],
];

const hand = (side, sign) => ({
  mode: 'free', frame: 'world', relax: 0,
  ...gripPose(side, [sign * bar.handX, bar.y, bar.z], [-sign, 0, 0], bar.palm),
  pole: [sign * 0.46, 0.38, 0.20],
});
const foot = sign => ({
  mode: 'floor', at: [sign * heel.x, heel.z], heading: 0, pitch: heel.pitch, lift: 0.0003,
  pole: [sign * heel.x, 0.85, 0.5],
});
const motion = build(duration, {
  pelvis, hips: { up, front },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [] },
}, { pull });

const wood = '#776354';
const tabletopRear = -0.659;
const tabletopFront = -0.064;
const gripRecessBack = -0.095;
const tabletopPanels = [[-0.58, -0.285], [-0.160, 0.160], [0.285, 0.58]];
const boardBottom = bar.y - 0.012;
const boardThickness = 0.028;
// A solid table with a rounded front lip. The upper lip joins the slab at the
// center and corners, leaving two shallow grip recesses around the edge.
export const tableProps = [
  { type: 'pullupBar', at: [0, 0, bar.z], width: bar.width, height: bar.y },
  {
    type: 'wall', at: [0, boardBottom, gripRecessBack],
    size: [1.16, boardThickness, gripRecessBack - tabletopRear], base: wood,
  },
  ...tabletopPanels.map(([left, right]) => ({
    type: 'wall', at: [(left + right) / 2, boardBottom, tabletopFront],
    size: [right - left, boardThickness, tabletopFront - gripRecessBack], base: wood,
  })),
  ...[-0.531, 0, 0.531].map((x, index) => ({
    type: 'wall', at: [x, boardBottom, bar.z], size: [index === 1 ? 0.176 : 0.094, 0.028, bar.z - tabletopFront + 0.013], base: wood,
  })),
  ...[-0.538, 0.538].map(x => ({
    type: 'wall', at: [x, 0, tabletopRear + 0.068], size: [0.054, boardBottom, 0.054], base: wood,
  })),
];

export default {
  id: 'h-straight-leg-table-inverted-row', name: '桌沿直腿反向划船', nameEn: 'Straight-Leg Table Inverted Row',
  sourceBatch: 'full-body-gaps-r2-batch3', fps: 30, size: 1080, alignClavicles: false,
  v5: { hubGraspHands: ['left', 'right'], headFlexDeg: -8 },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['lats', 'scapular', 'biceps'], pulseTrack: 'pull', pulseBase: 0.25 },
  camera: { dir: [1, 0.11, 0.78], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe'],
    pad: 0.20, k: 1, at: 1.78, fitTimeline: true, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0 },
  frame: { mode: 'fit', width: 920, height: 740, cx: 512, cy: 545 }, stillAt: 1.78,
  keyFrames: [0, 0.45, 1.04, 1.65, 2.02, 2.82, 3.66, 4.45, 5.05, 5.65, 6.02, 6.84, 7.66, 8],
  props: tableProps,
  qa: { pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })), straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: [] },
};
