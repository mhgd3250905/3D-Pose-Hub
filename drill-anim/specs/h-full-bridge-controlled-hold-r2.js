import { build, keys, REST, DEG, sg } from './_home-armfix-r1.mjs';

const duration = 10;
const holdFrom = 3.2;
const holdTo = 6.2;
const crownFrom = 1.48;
const crownTo = 1.66;
const upperBackAt = 8.47;
const lowerBackAt = 8.83;
const settleAt = 9.2;
const arch = keys([[0, 0], [0.55, 0], [holdFrom, 1], [holdTo, 1], [settleAt, 0]], duration);
const crown = keys([[0, 0], [0.77, 0], [crownFrom, 1], [crownTo, 1], [2.5, 0]], duration);
const tuck = keys([[0, 0], [7.42, 0], [8.4, 1], [settleAt, 1], [9.9, 0]], duration);
const worldX = [1, 0, 0];
const supine = { up: [0, 0, -1], front: [0, 1, 0] };
const waistFromPelvis = REST.waist.map((value, i) => value - REST.pelvis[i]);
const shouldersFromWaist = REST.shoulderCenter.map((value, i) => value - REST.waist[i]);

function supineVector(vector, degrees) {
  const [x, vertical, forward] = vector;
  const c = Math.cos(degrees * DEG), s = Math.sin(degrees * DEG);
  return [x, c * forward + s * vertical, s * forward - c * vertical];
}

// Values are shoulder centre Y/Z, pelvis pitch, lower-spine pitch, upper-spine pitch.
// The relaxed upper back returns before the lower back and pelvis.
const supineRest = [0.0986, -0.317, -12, 0, 0];
const crownApproach = [0.287, -0.389, 0, 16, -54];
const fullArch = [0.505, -0.527, 19, 21, -36];
const upperBackSettle = [0.068, -0.320, -10, -34, -1];
const lowerBackSettle = [0.10074, -0.317, -24, -12, 3];
const controls = [
  [0, supineRest], [0.55, supineRest],
  [crownFrom, crownApproach], [crownTo, crownApproach],
  [holdFrom, fullArch], [holdTo, fullArch],
  [upperBackAt, upperBackSettle], [lowerBackAt, lowerBackSettle],
  [settleAt, supineRest],
];
const posture = supineRest.map((_, axis) => keys(controls.map(([time, row]) => [time, row[axis]]), duration));
const crownApproachLift = keys([
  [0, 0], [18 / 30, 0], [22 / 30, 0.004], [24 / 30, 0.010], [28 / 30, 0.021],
  [32 / 30, 0.034], [36 / 30, 0.042], [40 / 30, 0.041], [crownFrom, 0.035],
  [crownTo, 0.035], [52 / 30, 0.0336], [54 / 30, 0.030], [57 / 30, 0.018], [61 / 30, 0.003], [67 / 30, 0],
], duration);
// Ease the head just above the floor while the hips rotate into the bridge.
const crownClearance = keys([
  [0, 0], [1.12, 0], [1.3, 0.0039], [crownFrom, 0.00603], [crownTo, 0.00603],
  [1.77, 0.00595], [1.9, 0.0053], [2.0, 0.0044], [2.23, 0],
], duration);
const headInArch = keys([[0, 0], [crownTo, 0], [holdFrom, 1], [holdTo, 1], [8.1, 0]], duration);


// Small measured floor offsets keep the skull and back above the support plane
// through the light brush and the ordered return.
const settledOffsets = [
  [0, 0],
  [17, 0],
  [18, 0.545],
  [19, 0.701],
  [20, 0.37],
  [21, 0.325],
  [22, 1.627],
  [23, 0.74],
  [24, 0.026],
  [25, 0.956],
  [26, 0.107],
  [27, 0],
  [28, 1.017],
  [29, 2.423],
  [30, 0.922],
  [31, 0],
  [32, 0],
  [33, 0.593],
  [34, 0],
  [243, 0],
  [244, 4.682],
  [245, 9.232],
  [246, 13.338],
  [247, 16.988],
  [248, 20.167],
  [249, 22.877],
  [250, 25.11],
  [251, 26.863],
  [252, 28.13],
  [253, 28.915],
  [254, 29.208],
  [255, 28.7],
  [256, 26.986],
  [257, 24.239],
  [258, 20.663],
  [261, 8.15],
  [262, 4.548],
  [263, 1.773],
  [264, 0.082],
  [265, 0.196],
  [267, 0],
  [300, 0],
];

function floorOffset(time) {
  const frame = time * 30;
  const next = settledOffsets.findIndex(([key]) => key >= frame);
  if (next < 1) return 0;
  const [a, y0] = settledOffsets[next - 1];
  const [b, y1] = settledOffsets[next];
  return (y0 + (y1 - y0) * (frame - a) / (b - a)) / 1000;
}

const lumbarArc = keys([
  [0, 0], [2.05, 0], [holdFrom, 1], [holdTo, 1], [7.66, 0], [duration, 0],
], duration);

function bodyAt(time) {
  const [shoulderY, shoulderZ, baseHip, baseLumbar, baseUpper] = posture.map(track => track(time));
  const drive = lumbarArc(time);
  const hipPitch = baseHip + (-9) * drive;
  const lowerSpine = baseLumbar + (-21) * drive;
  const upperSpine = baseUpper + (0) * drive;
  const shoulder = [0, shoulderY + crownApproachLift(time) + crownClearance(time) + floorOffset(time), shoulderZ];
  const waist = supineVector(waistFromPelvis, lowerSpine);
  const thorax = supineVector(shouldersFromWaist, upperSpine);
  const pelvis = shoulder.map((coordinate, i) => coordinate - waist[i] - thorax[i]);
  return { pelvis, shoulder, hipPitch, lowerSpine, upperSpine };
}
const foot = side => ({
  mode: 'floor', at: [sg(side) * 0.135, 0.390], floor: 0,
  heading: 0, pitch: 0, roll: 0,
  pole: [sg(side) * 0.142, 1.020, 0.406],
});

// Fingertips face the shoulders and knees. The hands keep one ground mark
// while the elbows extend and flex above them.
const hand = side => ({
  mode: 'floor', at: [sg(side) * 0.223, -0.485],
  finger: [-sg(side) * 0.085, 1],
  pole: time => {
    const sign = sg(side), { shoulder } = bodyAt(time);
    const deltaY = 0.028 - shoulder[1], deltaZ = -0.485 - shoulder[2];
    const length = Math.hypot(deltaY, deltaZ);
    return [sign * 0.26, shoulder[1] - 0.6 * deltaZ / length, shoulder[2] + 0.6 * deltaY / length];
  },
});
const pose = build(duration, {
  pelvis: time => bodyAt(time).pelvis,
  hips: { ...supine, rot: [[worldX, time => bodyAt(time).hipPitch]] },
  chest: {
    body: [[worldX, time => bodyAt(time).lowerSpine - bodyAt(time).hipPitch]],
    waist: [[worldX, time => bodyAt(time).upperSpine - bodyAt(time).lowerSpine]],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { arch, tuck });

const head = Array.from({ length: duration * 30 + 1 }, (_, frame) => {
  const time = frame / 30, u = headInArch(time), nod = tuck(time), brush = crown(time);
  return [
    0, 0, 0,
    -4.8 * (1 - u) - 4.2 * brush + 5.8 * nod,
    4 * u - brush + 10 * nod,
  ].map(angle => +angle.toFixed(3));
});

export default {
  id: 'h-full-bridge-controlled-hold-r2',
  revisionOf: 'h-full-bridge-controlled-hold',
  name: '全桥后弯（停 3 秒）', nameEn: 'Full Bridge, Three-Second Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true, groundShadow: false },
  v5r2: { fps: 30, head },
  timeline: { duration, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: ['glute-max', 'erectors', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'arch', pulseBase: 0.22 },
  camera: {
    dir: [1, 0.43, 0.24],
    fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee',
      'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.15, k: 1, at: 4.5, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 780, cx: 512, cy: 540 },
  keyFrames: [0, 0.55, 1.05, crownFrom, crownTo, 2.25, holdFrom, 4.5, holdTo, 7.12, upperBackAt, lowerBackAt, settleAt, 10],
  stillAt: 4.5,
  props: [],
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    fullBridge: { crownFrom, crownTo, holdFrom, holdTo, upperBackAt, lowerBackAt, settleAt, chinTuckStart: 7.42 },
  },
};
