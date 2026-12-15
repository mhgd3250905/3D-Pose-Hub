// Preserve the 72 degree descent. Match the published 1 s lead,
// 3.5 s eccentric, .5 s support and 1.5 s hand-assisted reset.
import source from './h-floor-nordic-hand-reset-vision1.js';
import { R, TH, SH, rotX, scripted, curve } from './_thomas-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-floor-nordic-hand-reset-vision3';
s.revisionOf = source.id;
s.alignBendPlanes = true;
const duration = 8, release = 170 / 30;
const sides = [['left', 1], ['right', -1]];
const ankleY = .17603, ankleZ = -.399;
const b = s.pose.base;
const rad = Math.PI / 180;
const add = (a, b) => a.map((p, i) => p + b[i]);
const sub = (a, b) => a.map((p, i) => p - b[i]);
const mix = (a, b, k) => a.map((p, i) => p + (b[i] - p) * k);
const lean = curve([[0, 0], [1, 0], [4.5, 1], [5, 1], [release, 28/72], [6.5, 0]], duration);
const torso = curve([[0, 0], [1, 0], [4.5, 72], [5, 72], [release, 84], [6.5, 0]], duration);
const reset = curve([[0, 0], [release, 0], [6.5, 1]], duration);

// R3 kneecap support height (mm) sampled at 3 degree intervals.
// The contact point rolls as the knee opens. The ankle stays fixed.
const heights = [56.88, 56.77, 56.54, 56.18, 55.69, 55.67, 56.02, 56.31, 56.49,
  56.57, 56.55, 56.41, 56.23, 56.04, 55.74, 55.42, 55.06, 54.70, 54.23, 53.79,
  53.37, 53.13, 53.87, 54.60, 55.30];
function body(angle, pitch) {
  const i = Math.min(Math.floor(angle / 3), heights.length - 2);
  const y = (heights[i] + (heights[i+1] - heights[i]) * (angle / 3 - i)) / 1000;
  const z = ankleZ + Math.sqrt(SH * SH - (ankleY - y) ** 2);
  const hip = [R.hip.left[0], y + TH * Math.cos(angle * rad), z + TH * Math.sin(angle * rad)];
  const pelvis = sub(hip, rotX(sub(R.hip.left, R.pelvis), pitch));
  const shoulder = add(pelvis, rotX(sub([.187907, 1.370247, -.004196], R.pelvis), pitch));
  return { y, z, pelvis, shoulder };
}
const home = [.24, .68, .30], plant = [.24, .0298, .70];
const lowOffset = sub(plant, body(28, 84).shoulder);
const highOffset = sub(home, body(0, 0).shoulder);
for (const [side, sign] of sides) {
  b.feet[side] = { mode: 'free', frame: 'world', ankle: [sign * R.hip.left[0], ankleY, ankleZ],
    rot: [[[1, 0, 0], 78]] };
  b.hands[side].relax = 0;
  b.hands[side].elbowTwist = sign * 56;
}

// Fix both hands through the sit-back. Once they leave the mat, use
// shoulder-relative targets to avoid pulling the elbows into extension.
const motion = scripted(b, t => {
  const a = lean(t) * 72, p = torso(t);
  const { pelvis, y, z, shoulder } = body(a, p);
  const wrist = t >= 6.5 ? home : t < 4.5 ? mix(home, plant, a / 72)
    : t < release ? plant : add(shoulder, mix(lowOffset, highOffset, reset(t)));
  const o = { 'hips.rot.0.1': p, 'pelvis.0': pelvis[0], 'pelvis.1': pelvis[1], 'pelvis.2': pelvis[2] };
  for (const [side, sign] of sides) {
    // Compensate for the 0.75 mm difference between the two palm surfaces.
    const hand = [sign * wrist[0], wrist[1] - (sign < 0 ? .00075 : 0), wrist[2]];
    hand.forEach((v, i) => o['hands.' + side + '.wrist.' + i] = v);
    [sign * R.hip.left[0], y, z].forEach((v, i) => o['feet.' + side + '.pole.' + i] = v);
  }
  return o;
}, duration);
motion.tracks.lean = source.timeline.tracks.lean.map((_, i) => [+(i/s.fps).toFixed(5), lean(i/s.fps), 'linear']);
motion.tracks.toe = [[0, -78, 'linear'], [duration, -78, 'linear']];
s.timeline = { duration, tracks: motion.tracks };
s.pose.deltas = { ...motion.deltas, lean: {}, toe: {} };
s.v6 = { forefoot: { left: 'toe', right: 'toe' } };

// Keep the wall-mounted bench, move the apron and front rail clear
// of the shoes and align the existing roller with the raised heels.
const wallZ = -.84, rollerZ = -.4394, rollerY = .2612;
const [mat, wall, bench, plate, strut] = source.props;
s.props = [
  mat,
  { ...wall, at: [0, 0, wallZ] },
  { ...bench, at: [0, 0, wallZ + bench.depth / 2], height: .402 },
  ...[-.239, .239].flatMap(x => [
    { ...plate, at: [x, rollerY - .07, wallZ + .014] },
    { ...strut, at: [x, rollerY - .020, rollerZ + .015],
      size: [.032, .040, rollerZ + .015 - (wallZ + .014)] },
  ]),
  { ...source.props[7], at: [0, rollerY, rollerZ] },
];
s.stillAt = 4.5;
s.keyFrames = [0, 1, 3, 4.5, 5, release, 6.5, 8];
s.camera.at = 4.5;
export default s;
