import { build, keys, lerp, norm, REST, restPtW, rot, TH, SH, DEG } from './_home-armfix-r1.mjs';

const duration = 6;
const depth = keys([[0, 0], [3, 1], [4, 1]], duration);
const lean = time => lerp(5, 45, depth(time));
const pelvicTilt = time => lerp(5, 12, depth(time));
const tabletop = 0.500;
// The small floor-solver offset places the V5 heel on the actual table plane.
const heel = { x: 0.146, ankleY: 0.57443, ankleZ: 0.750, soleCorrection: 0.00020 };
const leftHipRest = REST.hip('left').map((n, i) => n - REST.pelvis[i]);
const pitchAxis = [1, 0, 0];
const upright = [0, 1, 0];
// Set the loaded shoulder slightly forward to give the forearm and dumbbell room.
const loadedShoulderYaw = -22;
const bodyFrame = time => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[upright, loadedShoulderYaw], [pitchAxis, lean(time)]] });

function pelvis(time) {
  const x = -0.025;
  const y = lerp(0.948, 0.931, depth(time));
  const hip = rot(leftHipRest, pitchAxis, pelvicTilt(time));
  const knee = lerp(165.6, 177.5, depth(time)) * DEG;
  // Solve the hip position from the planted ankle and the authored knee angle.
  const reach2 = TH ** 2 + SH ** 2 - 2 * TH * SH * Math.cos(knee);
  const lateral = heel.x - x - hip[0];
  const rise = heel.ankleY - y - hip[1];
  const forward = Math.sqrt(reach2 - lateral ** 2 - rise ** 2);
  return [x, y, heel.ankleZ - hip[2] - forward];
}

function shoulder(time) {
  return restPtW(bodyFrame(time), pelvis(time), REST.shoulder('left'));
}

function armDrop(time) {
  const p = depth(time);
  const x = lerp(0.016, 0.021, p) - shoulder(time)[0];
  const z = lerp(0.253, 0.150, p);
  return [x, -Math.sqrt(0.478 ** 2 - x ** 2 - z ** 2), z];
}

const loadedHand = {
  mode: 'free', frame: 'world', relax: 0,
  wrist: time => shoulder(time).map((n, i) => n + armDrop(time)[i]),
  finger: time => norm(armDrop(time)), normal: [-1, 0, 0],
  pole: time => shoulder(time).map((n, i) => n + [0.51, -0.18, 0.74][i]),
};
const bracingHand = {
  mode: 'free', frame: 'hips',
  palmAt: time => [lerp(-0.156, -0.159, depth(time)), 0.948, -0.030],
  finger: [0.01, -0.32, 0.94], normal: [1, 0, 0],
  poleLow: [-0.58, 1.15, -0.42], relax: 0,
};

const table = {
  type: 'chair', at: [0.190, 0, 0.860], yaw: 0, height: tabletop,
  width: 0.76, depth: 0.52, back: 0, colour: '#51443c', padColour: '#9a7a61',
};
const grip = { side: 'left', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.0162, thumbXs: -0.06, thumbLift: 0.006 };
const dumbbell = {
  type: 'dumbbell', attach: 'leftHand', length: 0.260, plate: 0.046,
  offset: [0.09564, -0.02992, 0], rot: [[[0, 1, 0], -90]],
};

const movement = build(duration, {
  pelvis,
  hips: { up: upright, front: [0, 0, 1], rot: [[pitchAxis, pelvicTilt]] },
  chest: { body: [[pitchAxis, time => -pelvicTilt(time)], [upright, loadedShoulderYaw], [pitchAxis, lean]] },
  hands: { left: loadedHand, right: bracingHand },
  feet: {
    left: { mode: 'floor', at: [heel.x, heel.ankleZ], heading: 0, pitch: -68,
      floor: tabletop + heel.soleCorrection, pole: [0.15, 0.86, 1.5] },
    right: { mode: 'floor', at: [-0.121, -0.107], heading: -4, pitch: 0,
      pole: [-0.142, 0.55, 0.82] },
  },
}, { depth });

const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'leftAnkle', 'rightToe', 'rightAnkle'];

export default {
  id: 'h-table-heel-loaded-hinge',
  name: '单脚搭桌持铃俯身',
  nameEn: 'Heel-on-Table Dumbbell Fold',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { grip, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: movement.tracks },
  pose: { base: movement.base, deltas: movement.deltas },
  props: [table, dumbbell],
  highlight: { groups: ['hamstrings', 'glute-max'], side: 'both', pulseTrack: 'depth', pulseBase: 0.3 },
  camera: { dir: [-1, 0.23, 0.43], fit, pad: 0.18, fitTimeline: true, at: 3.5 },
  frame: { mode: 'fit', width: 880, height: 880, cx: 516, cy: 516 },
  stillAt: 3.5, keyFrames: [0, 1.5, 3.5, 5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 165 }, { j: 'elbow.left', min: 160 }],
    allowContact: ['heelL|table', 'footR|floor', 'handL|dumbbell', 'handR|hip'],
  },
};
