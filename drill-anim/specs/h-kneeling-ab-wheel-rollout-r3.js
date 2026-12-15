// Keep the V5 two-hand grip, waist fit, wheel and kneeling rollout setup.
import { Vector3 } from 'three';
import previous from './h-kneeling-ab-wheel-rollout-r2.js';
import { build, keys, REST, DEG, TH, SH, UA, FA } from './_home-armfix-r1.mjs';

const duration = 8;
const progress = keys([[0, 0], [2, 1], [2.5, 1]], 4);
const [mat, wheel] = structuredClone(previous.props);
const { radius, gripX, gripRadius } = wheel;
const handLength = .096;
const handDepth = .030;
// Match the native V5 grip to the 32 mm handles, including the thumb.
const wrap = { cx: -handLength, cy: -handDepth, xs: -.085, r: gripRadius, thumbXs: -.066 };
const [hipX, hipY, hipZ] = REST.hip('left');
const hipOffset = new Vector3(0, hipY - REST.pelvis[1], hipZ - REST.pelvis[2]);
const shoulderOffset = new Vector3(...REST.shoulder('left')).sub(new Vector3(...REST.pelvis));
const xAxis = new Vector3(1, 0, 0);
const ankleY = .12015;
const ankleZ = -.410;
// V5 support height in mm, sampled at equal intervals of extension.
// Keep each shoe fixed and let the knee follow the shin radius.
const kneeMm = [38.246, 38.569, 38.906, 39.324, 39.742, 40.144, 40.545, 40.987, 41.519, 42.03, 42.525,
  42.997, 43.452, 44.011, 44.589, 45.134, 45.694, 46.333, 46.929, 47.493, 48.01, 48.553, 49.141,
  49.681, 50.21, 50.791, 51.307, 51.82, 52.313, 52.807, 53.35, 53.899, 54.488];

function frame(t) {
  const p = progress(t);
  const index = p * (kneeMm.length - 1);
  const i = Math.min(Math.floor(index), kneeMm.length - 2);
  const kneeY = (kneeMm[i] + (index - i) * (kneeMm[i + 1] - kneeMm[i])) / 1000;
  const kneeZ = ankleZ + Math.sqrt(SH ** 2 - (kneeY - ankleY) ** 2);
  const thigh = (-18 + 86 * p) * DEG;
  const pitch = 61 + 19 * p;
  const hip = new Vector3(0, kneeY + TH * Math.cos(thigh), kneeZ + TH * Math.sin(thigh));
  const pelvis = hip.sub(hipOffset.clone().applyAxisAngle(xAxis, pitch * DEG));
  const shoulder = shoulderOffset.clone().applyAxisAngle(xAxis, pitch * DEG).add(pelvis);

  // Both arms keep the same small bend. The wheel stays on the floor.
  const arm = Math.sqrt(UA ** 2 + FA ** 2 - 2 * UA * FA * Math.cos(168 * DEG));
  const along = Math.sqrt(arm ** 2 - (gripX - shoulder.x) ** 2) + handLength;
  const angle = Math.asin((radius - shoulder.y) / Math.hypot(along, handDepth)) + Math.atan2(handDepth, along);
  const forward = new Vector3(0, Math.sin(angle), Math.cos(angle));
  const up = new Vector3(0, Math.cos(angle), -Math.sin(angle));
  const wheelZ = shoulder.z + along * forward.z - handDepth * up.z;
  return { kneeY, kneeZ, pelvis, pitch, shoulder, forward, up, wheelZ };
}
function hand(sign, t) {
  const { forward, up, wheelZ, shoulder } = frame(t);
  const wrist = new Vector3(sign * gripX, radius, wheelZ)
    .addScaledVector(forward, -handLength).addScaledVector(up, handDepth);
  const rotate = (x, y, z) => forward.clone().multiplyScalar(x).addScaledVector(up, y)
    .addScaledVector(xAxis, -sign * z).toArray();
  shoulder.x *= sign;
  return {
    wrist: wrist.toArray(),
    finger: rotate(.98253144, .05483374, .17783482),
    normal: rotate(.06068526, -.99777448, -.02762938),
    pole: shoulder.lerp(wrist, .5).add(new Vector3(sign * .17, -.05, -.07)).toArray(),
  };
}
const both = make => ({ left: make(1), right: make(-1) });
wheel.startZ = frame(0).wheelZ;
mat.at[2] = -.26;
mat.size[0] = .8;
const cycle = build(duration, {
  pelvis: t => frame(t).pelvis.toArray(),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => frame(t).pitch]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: both(sign => ({
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => hand(sign, t).wrist,
    finger: t => hand(sign, t).finger,
    normal: t => hand(sign, t).normal,
    pole: t => hand(sign, t).pole,
    elbowTwist: sign * 17.5,
  })),
  feet: both(sign => ({
    mode: 'free', frame: 'world', ankle: [sign * hipX, ankleY, ankleZ],
    pole: t => [sign * hipX, frame(t).kneeY, frame(t).kneeZ],
    rot: [[[1, 0, 0], 135]],
  })),
  constraints: [], solve: { vars: [] },
  wheelTravel: t => frame(t).wheelZ - wheel.startZ,
}, { rollout: progress });
export default {
  ...previous, id: 'h-kneeling-ab-wheel-rollout-r3', revisionOf: previous.id,
  v5: { ...previous.v5, grip: { side: 'right', ...wrap }, grip2: { side: 'left', ...wrap } },
  alignBendPlanes: true, breath: 0,
  pose: { base: cycle.base, deltas: cycle.deltas },
  timeline: { duration, tracks: cycle.tracks },
  props: [mat, wheel], camera: { ...previous.camera, at: 2.25 },
  stillAt: 2.25, keyFrames: [0, 1, 2.25, 3.25, 4, 5, 6.25, 7.25],
  reviewed: false, userAccepted: false, releaseEligible: false,
};
