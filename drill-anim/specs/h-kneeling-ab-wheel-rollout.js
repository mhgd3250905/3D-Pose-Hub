// Kneeling rollout using one ground-contact axle and the approved V5 dual hand wrap.
import { Vector3 } from 'three';
import { build, keys } from '../lib/home-anim.mjs';
import { DEG, REST, TH } from './_home-armfix-r1.mjs';

const duration = 8;
const progress = keys([[0, 0], [0.6, 0], [3.3, 1], [4, 1], [6.7, 0]], duration);
const wheelRadius = 0.096;
const gripX = 0.157;
const gripRadius = 0.016;
const gripForward = 0.085;
const gripBelow = 0.0265;
// Small vertical corrections retain skin contact as the bent knee changes shape.
const kneeFloorMm = [-9.185, -8.819, -8.263, -7.809, -7.278, -6.682, -6.106, -5.537, -4.814,
  -3.907, -3.177, -2.353, -1.379, -0.53, 0.168, 1.039, 1.805];
function kneeHeight(p) {
  const index = p * (kneeFloorMm.length - 1);
  const first = Math.min(kneeFloorMm.length - 2, Math.floor(index));
  const offset = kneeFloorMm[first] + (kneeFloorMm[first + 1] - kneeFloorMm[first]) * (index - first);
  return 0.055 + offset / 1000;
}
const kneeZ = 0.001;
const ankleZ = kneeZ - 0.41655;
const sides = ['left', 'right'];
const sign = side => side === 'left' ? 1 : -1;
const xAxis = new Vector3(1, 0, 0);
const yOffset = REST.hip('left')[1] - REST.pelvis[1];
const zOffset = REST.hip('left')[2] - REST.pelvis[2];

function frame(t) {
  const p = progress(t);
  const thighPitch = (-23 + 91 * p) * DEG;
  const bodyPitch = (65 + 15 * p) * DEG;
  const hip = new Vector3(0, kneeHeight(p) + TH * Math.cos(thighPitch), kneeZ + TH * Math.sin(thighPitch));
  const pelvis = hip.clone().sub(new Vector3(0, yOffset, zOffset).applyAxisAngle(xAxis, bodyPitch));
  const relativeShoulder = new Vector3(...REST.shoulder('left')).sub(new Vector3(...REST.pelvis));
  const shoulder = relativeShoulder.applyAxisAngle(xAxis, bodyPitch).add(pelvis);
  const armReach = 0.466 + 0.009 * p;
  const outward = gripX - shoulder.x;
  const armInPlane = Math.sqrt(armReach * armReach - outward * outward);
  const along = armInPlane + gripForward;
  const vertical = wheelRadius - shoulder.y;
  const handPitch = Math.asin(vertical / Math.hypot(along, gripBelow)) + Math.atan2(gripBelow, along);
  const handForward = new Vector3(0, Math.sin(handPitch), Math.cos(handPitch));
  const handUp = new Vector3(0, Math.cos(handPitch), -Math.sin(handPitch));
  const wheelZ = shoulder.z + along * handForward.z - gripBelow * handUp.z;
  return { p, pelvis, pitch: bodyPitch / DEG, wheelZ, handForward, handUp, shoulder };
}

export const startZ = frame(0).wheelZ;
export const reachZ = frame(3.3).wheelZ;
export const gripGeometry = { radius: wheelRadius, width: 0.06, gripX, gripLength: 0.16, gripRadius };
export const kneelingMat = { type: 'mat', at: [0, 0, -0.21], size: [0.58, 0.66, 0.006], yaw: 90 };
export function wheelAt(t) { return frame(t).wheelZ; }

const palmFrame = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};
function grip(side, t) {
  const s = sign(side);
  const { handForward, handUp, wheelZ } = frame(t);
  const axes = [handForward.clone().multiplyScalar(s), handUp, xAxis.clone().multiplyScalar(-s)];
  const rotate = v => axes.reduce((sum, axis, i) => sum.addScaledVector(axis, v[i]), new Vector3()).toArray();
  return {
    wrist: new Vector3(s * gripX, wheelRadius, wheelZ).addScaledVector(handForward, -gripForward)
      .addScaledVector(handUp, gripBelow).toArray(),
    finger: rotate(palmFrame[side][0]),
    normal: rotate(palmFrame[side][1]),
  };
}
const sideObjects = draw => Object.fromEntries(sides.map(side => [side, draw(side)]));
const pose = build(duration, {
  pelvis: t => frame(t).pelvis.toArray(),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => frame(t).pitch]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: sideObjects(side => ({
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => grip(side, t).wrist,
    finger: t => grip(side, t).finger,
    normal: t => grip(side, t).normal,
    pole: t => {
      const { shoulder } = frame(t);
      const wrist = new Vector3(...grip(side, t).wrist);
      shoulder.x *= sign(side);
      return shoulder.lerp(wrist, 0.5).add(new Vector3(sign(side) * 0.17, -0.05, -0.07)).toArray();
    },
  })),
  feet: sideObjects(side => ({
    mode: 'free', frame: 'world', ankle: t => [sign(side) * REST.hip('left')[0], kneeHeight(progress(t)), ankleZ],
    rot: [[[1, 0, 0], 175]], pole: t => [sign(side) * REST.hip('left')[0], kneeHeight(progress(t)), kneeZ],
  })),
  constraints: [],
  solve: { vars: [] },
  wheelTravel: t => wheelAt(t) - startZ,
}, { rollout: progress });

const wrap = { cx: -gripForward, cy: -gripBelow, xs: -gripForward, r: gripRadius };
export default {
  id: 'h-kneeling-ab-wheel-rollout',
  name: '跪姿健腹轮前滚',
  nameEn: 'Kneeling Ab-Wheel Rollout',
  modelProfile: 'training-human-v2plus',
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...wrap }, grip2: { side: 'left', ...wrap } },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  pose: { base: pose.base, deltas: pose.deltas },
  timeline: { duration, tracks: pose.tracks },
  camera: {
    dir: [1, 0.36, 0.37],
    fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'],
    pad: 0.21, k: 0.9, at: 3.5, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 790, cx: 524, cy: 532 },
  highlight: { groups: ['abs', 'obliques'], side: 'both', pulseTrack: 'rollout', pulseBase: 0.25 },
  props: [
    kneelingMat,
    { type: 'abWheel', ...gripGeometry, startZ, floorY: 0, travelParam: 'wheelTravel' },
  ],
  stillAt: 3.6,
  keyFrames: [0, 0.6, 1.9, 3.3, 4, 5.4, 6.7],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
};
