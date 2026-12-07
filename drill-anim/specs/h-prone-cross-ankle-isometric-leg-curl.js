import { add, build, DEG, keys, lerp, mul, norm, REST, restPtW, rot, SH, sg, sub, TH, UA, FA } from './_home-armfix-r1.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { footRot } from '../lib/foot-orient.mjs';

const duration = 9;
const resistance = keys([[0, 0], [1.5, 1], [6.5, 1], [8, 0]], duration);
const pelvis = [-0.45, 0.11668, 0];
const pitchAxis = [0, 0, 1];
const hipPitch = 10;
const lowerTorsoPitch = 12;
const torsoBend = 9;
const prone = { up: [1, 0, 0], front: [0, -1, 0] };
const hips = { ...prone, rot: [[pitchAxis, hipPitch]] };
const upAxis = [0, 1, 0];
const floorNormal = [0, -1, 0];
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const signZ = side => -sg(side);
const waist = restPtW({ ...hips, rot: [[pitchAxis, lowerTorsoPitch]] }, pelvis, REST.waist);

function forearm(side) {
  const sign = signZ(side);
  const wrist = [0.238, 0.030, sign * 0.165];
  const unrotatedShoulder = restPtW(prone, pelvis, REST.shoulder(side));
  const unrotatedWaist = restPtW(prone, pelvis, REST.waist);
  const shoulder = add(waist, rot(sub(unrotatedShoulder, unrotatedWaist), pitchAxis, torsoBend));
  const ray = sub(wrist, shoulder);
  const reach = Math.hypot(...ray);
  const along = norm(ray);
  const delta = (UA ** 2 - FA ** 2 + reach ** 2) / (2 * reach);
  const ringCentre = add(shoulder, mul(along, delta));
  const radius = Math.sqrt(UA ** 2 - delta ** 2);
  const inPlaneUp = norm(sub(upAxis, mul(along, along[1])));
  const sideAxis = norm(cross(along, inPlaneUp));
  const height = (0.0506 - ringCentre[1]) / inPlaneUp[1];
  const wing = Math.sqrt(radius ** 2 - height ** 2);
  const outer = Math.sign(sideAxis[2]) * sign;
  const elbow = add(add(ringCentre, mul(inPlaneUp, height)), mul(sideAxis, outer * wing));
  return {
    mode: 'free', frame: 'world', wrist,
    finger: [0.98, 0, -sign * 0.10], normal: floorNormal, pole: elbow, relax: 0,
  };
}

function kneePoint(side) {
  const hip = restPtW(hips, pelvis, REST.hip(side));
  const kneeY = 0.0847;
  const kneeZ = signZ(side) * 0.111;
  return [hip[0] - Math.sqrt(TH ** 2 - (kneeY - hip[1]) ** 2 - (kneeZ - hip[2]) ** 2), kneeY, kneeZ];
}

function lowerLeg(side, riseDeg, acrossDeg, toeSetDeg) {
  const rise = riseDeg * DEG, across = acrossDeg * DEG;
  const knee = kneePoint(side);
  const direction = [-Math.cos(rise) * Math.cos(across), Math.sin(rise), Math.cos(rise) * Math.sin(across)];
  const ankle = add(knee, mul(direction, SH));
  const shinUp = mul(direction, -1);
  const front = norm(sub(floorNormal, mul(shinUp, dot(floorNormal, shinUp))));
  const toeSet = toeSetDeg * DEG;
  const toes = sub(mul(front, Math.cos(toeSet)), mul(shinUp, Math.sin(toeSet)));
  const footUp = add(mul(shinUp, Math.cos(toeSet)), mul(front, Math.sin(toeSet)));
  return { ankle, pole: knee, rotation: footRot(toes, footUp, [0, 1, 0])[0] };
}

function rightLeg() {
  return lowerLeg('right', 43, -1.5, 30);
}
function leftLeg(time) {
  const p = resistance(time);
  return lowerLeg('left', lerp(53, 47, p), lerp(53.5, 51.5, p), -4.5);
}

const motion = build(duration, {
  pelvis,
  hips,
  chest: { body: [[pitchAxis, lowerTorsoPitch - hipPitch]], waist: [[pitchAxis, torsoBend - lowerTorsoPitch]] },
  hands: { left: forearm('left'), right: forearm('right') },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: rightLeg().ankle, pole: rightLeg().pole, rot: [rightLeg().rotation] },
    left: { mode: 'free', frame: 'world', ankle: time => leftLeg(time).ankle,
      pole: kneePoint('left'), rot: [[time => leftLeg(time).rotation[0], time => leftLeg(time).rotation[1]]] },
  },
}, { resistance });

// Keep the three coordinates on the same exact arc around the planted knee.
for (const [track, delta] of Object.entries(motion.deltas)) {
  const coordinate = delta.feet?.left?.ankle?.indexOf(1) ?? -1;
  if (coordinate < 0) continue;
  motion.tracks[track] = motion.tracks[track].map((_, frame) => {
    const time = frame / 30;
    return [time, leftLeg(time).ankle[coordinate], 'linear'];
  });
}

// The raised right lower leg stays still while the left foot applies resistance.
const fit = ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'];
export default {
  id: 'h-prone-cross-ankle-isometric-leg-curl',
  name: '俯卧交脚腿弯举',
  nameEn: 'Prone Self-Resisted Leg Curl',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  v5r2: { fps: 30, head: perFrame(duration, () => [0, 0, 0, 29.8, 1.2]) },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'mat', at: [-0.44, 0, 0], size: [2.16, 0.90, 0.006] }],
  highlight: { groups: ['hamstrings'], side: 'right', pulseTrack: 'resistance', pulseBase: 0.3 },
  camera: { dir: [-0.68, 0.41, 1], fit, pad: 0.16, fitTimeline: true, at: 4 },
  frame: { mode: 'fit', width: 900, height: 720, cx: 516, cy: 536 },
  stillAt: 4, keyFrames: [0, 1.5, 4, 7.25],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'pelvis' }, { j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['footL|shinR', 'hip|mat', 'thighL|mat', 'thighR|mat', 'forearmL|mat', 'forearmR|mat', 'handL|mat', 'handR|mat', 'head|mat'],
  },
};
