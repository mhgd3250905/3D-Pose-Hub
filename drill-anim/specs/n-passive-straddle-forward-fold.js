import { build, keys, lerp, DEG, r4, sg } from '../lib/home-anim.mjs';

const duration = 5.5;
const fold = keys([[0, 0], [0.17, 0], [1.53, 1], [3.97, 1], [5.33, 0]], duration);
const axes = { up: [0, 1, 0], front: [0, 0, 1] };
const hipPitch = t => lerp(10, 88, fold(t));
const waistPitch = t => lerp(12, 3, fold(t));

function hipSocketOffsetZ(angle) {
  const radians = angle * DEG;
  return -0.0476 * Math.sin(radians) - 0.0045 * Math.cos(radians);
}

function pelvis(t) {
  const fraction = fold(t);
  // A little forward pelvic travel compensates for the posterior hip socket
  // shift during the hinge while the wide heels stay where they started.
  return r4([0, lerp(0.139, 0.144, fraction) + 0.004 * Math.sin(Math.PI * fraction) ** 2,
    hipSocketOffsetZ(10) - hipSocketOffsetZ(hipPitch(t)) + 0.006 * fraction]);
}

function foot(side) {
  const sign = sg(side);
  return {
    mode: 'floor',
    at: [sign * 0.865, 0.239],
    heading: sign * 72,
    pitch: -78,
    floor: 0.002,
    pole: [sign * 0.48, 0.95, 0.119],
  };
}

function rotatedYZ(y, z, angle) {
  const a = angle * DEG;
  return [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
}

function arms(side, t) {
  const sign = sg(side);
  const fraction = fold(t);
  const [, pelvisY, pelvisZ] = pelvis(t);
  // Measured armfix-r2 shoulder offset and the 30% pivot used by the waist solver.
  const [baseY, baseZ] = rotatedYZ(0.40672 * 0.3, -0.012425 * 0.3, hipPitch(t));
  const [chestY, chestZ] = rotatedYZ(0.40672 * 0.7, -0.012425 * 0.7, hipPitch(t) + waistPitch(t));
  const shoulderY = pelvisY + baseY + chestY;
  const shoulderZ = pelvisZ + baseZ + chestZ;
  const wristY = lerp(0.245, 0.033, fraction);
  const elbowY = lerp(shoulderY, wristY, 0.53) - lerp(0.037, 0.031, fraction);
  // Solve the two segment reaches at their intended heights. The pole selects
  // the lower elbow branch so nothing props the torso off the floor.
  const upperRun = Math.sqrt(0.25678 ** 2 - (shoulderY - elbowY) ** 2);
  const forearmRun = Math.sqrt(0.22805 ** 2 - (elbowY - wristY) ** 2);
  const yaw = 5 * DEG;
  const directionX = sign * Math.sin(yaw);
  const directionZ = Math.cos(yaw);
  const shoulderX = sign * 0.1879072;
  return {
    elbow: r4([shoulderX + directionX * upperRun, elbowY, shoulderZ + directionZ * upperRun]),
    wrist: r4([shoulderX + directionX * (upperRun + forearmRun), wristY, shoulderZ + directionZ * (upperRun + forearmRun)]),
  };
}

function hand(side) {
  return {
    mode: 'free',
    frame: 'world',
    wrist: t => arms(side, t).wrist,
    finger: t => [sg(side) * 0.087, -0.34 * (1 - fold(t)), 0.996],
    normal: [0, -1, 0],
    pole: t => arms(side, t).elbow,
    relax: 0.4,
  };
}

const motion = build(duration, {
  pelvis,
  hips: { ...axes, rot: [[[1, 0, 0], hipPitch]] },
  chest: { waist: [[[1, 0, 0], waistPitch]] },
  feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { fold });

export default {
  id: 'n-passive-straddle-forward-fold',
  name: '分腿坐被动前趴',
  nameEn: 'Passive Seated Straddle Forward Fold',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'both', pulseTrack: 'fold', pulseBase: 0.3 },
  camera: {
    dir: [0.65, 0.48, 1],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'],
    pad: 0.14, k: 0.93, drift: 0, at: 2.75, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 920, height: 760, cx: 512, cy: 530 },
  props: [],
  v5: { headFlexDeg: -9 },
  stillAt: 2.75,
  keyFrames: [0, 0.85, 1.53, 2.75, 3.97, 4.55, 5.33],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 168 }, { j: 'knee.right', min: 168 }],
  },
};
