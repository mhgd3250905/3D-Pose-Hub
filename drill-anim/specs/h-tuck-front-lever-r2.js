// Tuck front lever. Preserve the shoulder path, 15 mm scapula shift,
// shoulder-width fixed fists and original three-second horizontal hold.
import source from './h-tuck-front-lever.js';
import { R, TH, SH, curve, scripted, rotY, rotX } from './_thomas-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-tuck-front-lever-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
const sides = [['left', 1], ['right', -1]];
for (const [side, sign] of sides) {
  // The pole stays near the bar plane as the straight arm rotates.
  // No animation or additional roll of the fixed grasp is necessary.
  s.pose.base.hands[side].pole = [sign * .65, 2.16, .0175];
  s.pose.base.feet[side] = { mode: 'free', frame: 'hips' };
}

const duration = source.timeline.duration;
const tuck = curve([[0, 0], [.8, 0], [2.2, 1], [6, 1], [7.4, 0]], duration);
const rad = Math.PI / 180;
const add = (a, b) => a.map((p, i) => p + b[i]);
const motion = scripted(s.pose.base, t => {
  const k = tuck(t), row = Math.round(t * s.fps), out = {};
  const tracks = source.timeline.tracks;
  const trunk = tracks['hips.rot.0.1'][row][1];
  const curl = 23 * k, pelvis = trunk - curl;

  // Rotate the pelvis about the original armfix waist. Share the tuck
  // between pelvis and thighs to clear the bottom of the shirt.
  const waist = [0, .12201651, -.00372741];
  const start = rotX(waist, trunk), end = rotX(waist, pelvis);
  for (const i of [1, 2]) {
    const key = 'pelvis.' + i;
    out[key] = source.pose.base.pelvis[i] + tracks[key][row][1] + start[i] - end[i];
  }
  out['hips.rot.0.1'] = pelvis;
  out['chest.waist.0.1'] = curl;

  // Each leg moves in a single plane that turns slightly outward.
  // Carry that plane through to the toes despite world-space foot rotations.
  const f = (3 + 78.5 * k) * rad;
  const g = f - (3 + 133 * k) * rad;
  for (const [side, sign] of sides) {
    const yaw = sign * 7 * k;
    const knee = add(R.hip[side], rotY([0, -TH * Math.cos(f), TH * Math.sin(f)], yaw));
    const ankle = add(knee, rotY([0, -SH * Math.cos(g), SH * Math.sin(g)], yaw));
    const pole = add(knee, rotY([0, .5 * Math.sin(f), .5 * Math.cos(f)], yaw));
    const field = 'feet.' + side;
    ankle.forEach((v, i) => out[field + '.ankle.' + i] = v);
    pole.forEach((v, i) => out[field + '.poleLow.' + i] = v);
    const rot = [[[1, 0, 0], 23 - g / rad - pelvis], [[0, 1, 0], yaw], [[1, 0, 0], pelvis]];
    rot.forEach(([axis, angle], i) => {
      axis.forEach((v, j) => out[field + '.rot.' + i + '.0.' + j] = v);
      out[field + '.rot.' + i + '.1'] = angle;
    });
  }
  return out;
}, duration);
Object.assign(s.timeline.tracks, motion.tracks);
Object.assign(s.pose.deltas, motion.deltas);
export default s;
