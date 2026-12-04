import { add, build, keys, lerp, rot, REST, sg, sub } from './_home-armfix-r1.mjs';

const duration = 12;
const stepSeconds = 0.5;
const stepDistance = 0.256;
const firstWristZ = -0.365;
const toeAnchor = -0.495;
// The rendered V5 palm surface sits 4.6 mm below the authoring floor fixture.
const matTop = 0.0014;
const supportWristY = 0.03102;
const stepLift = 0.068;
const pitchAxis = [1, 0, 0];
const fold = keys([[0, 0], [1.4, 1], [10.15, 1], [11.5, 0]], duration);
const smooth = x => x ** 3 * (x * (6 * x - 15) + 10);
const clamp = x => Math.max(0, Math.min(1, x));
const contact = t => smooth(fold(t));

// The other palm is fixed in world space while one hand is in the air. Lift
// before moving the wrist horizontally, and finish moving before it lands.
function walk(side, t) {
  let count = 0;
  let swing = 0;
  for (let i = 0; i < 16; i++) {
    const outward = i < 8;
    if (side !== (((i % 2 === 0) === outward) ? 'left' : 'right')) continue;
    const start = outward ? 1.5 + i * stepSeconds : 6 + (i - 8) * stepSeconds;
    const progress = clamp((t - start) / stepSeconds);
    const travel = (1 - Math.cos(Math.PI * clamp((progress - 0.16) / 0.68))) / 2;
    count += (outward ? 1 : -1) * travel;
    swing = Math.max(swing, progress === 1 ? 0 : Math.sin(Math.PI * progress));
  }
  return { z: firstWristZ + stepDistance * count, swing };
}

function travel(t) {
  return clamp((walk('left', t).z + walk('right', t).z - 2 * firstWristZ) / (8 * stepDistance));
}

const unfold = t => travel(t) ** 1.55;
const hipPitch = t => contact(t) * lerp(139, 77, unfold(t));
const trunkPitch = t => contact(t) * lerp(8, 0, unfold(t));
const waistPitch = t => contact(t) * lerp(3, 0, unfold(t));
function pelvis(t) {
  const left = walk('left', t);
  const right = walk('right', t);
  const trunk = hipPitch(t) + trunkPitch(t);
  const shoulderOffset = add(rot(sub(REST.waist, REST.pelvis), pitchAxis, trunk),
    rot(sub(REST.shoulderCenter, REST.waist), pitchAxis, trunk + waistPitch(t)));
  const move = travel(t);
  const shoulderX = 0.030 * (right.swing - left.swing);
  const walkZ = (left.z + right.z) / 2 - 0.016 * move;
  // Keep the supporting palm reachable even when the hands are staggered.
  const reachHeight = (side, hand) => {
    const dx = shoulderX + REST.shoulder(side)[0] - sg(side) * 0.182;
    const dz = walkZ - hand.z;
    return supportWristY + Math.sqrt(0.483 ** 2 - dx ** 2 - dz ** 2) + stepLift * smooth(hand.swing);
  };
  const walkY = Math.min(lerp(0.511, 0.521, move), reachHeight('left', left), reachHeight('right', right));
  const shoulder = [shoulderX, lerp(1.365, walkY, contact(t)), lerp(-0.738, walkZ, contact(t))];
  return sub(shoulder, shoulderOffset);
}

function hand(side) {
  const direction = sg(side);
  const stand = t => 1 - fold(t);
  return {
    plant: { mode: 'floor', at: t => [direction * 0.182, walk(side, t).z], finger: [0, 1],
      pole: t => [direction * 0.39, 0.24, walk(side, t).z - 0.28] },
    free: { mode: 'free', frame: 'world', relativeToPlant: true,
      wrist: t => stand(t) > 0 ? [direction * 0.035, 0.861, -0.353] : [0, stepLift, 0],
      finger: t => stand(t) > 0 ? [0, -1, 0] : [0, 0, 1],
      normal: t => stand(t) > 0 ? [-direction, 0, 0] : [0, -1, 0],
      pole: t => [direction * 0.39, lerp(1.08, 0.26, contact(t)), walk(side, t).z - 0.28] },
    w: t => Math.max(stand(t), walk(side, t).swing),
  };
}

// Rotate the actual V5 outsole shape about its forward contact. Both toe
// anchors stay fixed as the heels rise during the walk-out.
const footPitch = t => 45 * travel(t);
const toeSole = [0, -0.0823, 0.2254];
const solePoints = [[0, -0.0838, -0.045], [0, -0.0838, 0.219], toeSole];
function foot(side) {
  const x = sg(side) * 0.106;
  return {
    mode: 'free', frame: 'world', rot: [[pitchAxis, footPitch]],
    ankle: t => {
      const angle = footPitch(t);
      const sole = Math.min(...solePoints.map(point => rot(point, pitchAxis, angle)[1]));
      return [x, matTop + 0.0006 - sole, toeAnchor - rot(toeSole, pitchAxis, angle)[2]];
    },
    pole: t => [x, lerp(0.56, 0.14, travel(t)), -0.27],
  };
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, hipPitch]] },
  chest: { body: [[pitchAxis, trunkPitch]], waist: [[pitchAxis, waistPitch]] },
  feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') },
  constraints: [], solve: { vars: [] },
}, { advance: travel });

export default {
  id: 'h-inchworm', name: '毛毛虫手走', nameEn: 'Inchworm Walk-Out', sourceBatch: 'fitness-b3',
  fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { groundShadow: false },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'serratus'], side: 'both', pulseTrack: 'advance', pulseBase: 0.28 },
  camera: { dir: [-1, 0.12, 0.24], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe',
    'rightToe', 'leftKnee', 'rightKnee'], pad: 0.19, at: 5.75, k: 1, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 850, height: 870, cx: 512, cy: 512 },
  props: [{ type: 'mat', at: [0, matTop, -0.05], size: [2.20, 0.73, 0.006], yaw: 90,
    colour: '#617b81', edgeColour: '#445f67', required: true }],
  stillAt: 5.75, keyFrames: [0, 1.50, 3.25, 5.75, 8.25, 10, 12],
  qa: { pins: [], allowContact: [] },
};
