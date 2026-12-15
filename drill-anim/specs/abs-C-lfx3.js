// Match the original V5 fixed-bar adapter and the 6 cm grip offset.
// Solve the 30 mm shoulder depression before checking the reach of the arms.
import source from './abs-C-lfx2.js';
import { R, TH, SH, scripted, curve } from './_thomas-armfix-r1.mjs';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const s = structuredClone(source);
s.id = 'abs-C-lfx3';
s.revisionOf = source.id;
s.solveShoulders = true;
s.alignBendPlanes = true;
const b = s.pose.base;
for (const c of b.constraints) if (c.type === 'reach') c.angle = 177.5;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [sign * .25, 1.15, .06], [0, 0, 1], [sign, 0, 0]);
  Object.assign(b.hands[side], grip, { elbowTwist: -23.8 * sign });
}

// One second to settle, then two 3.5 s repetitions.
// Each 1 s raise is followed by .8 s still, 1.5 s lowering and .2 s still.
const duration = 8;
const lift = curve([[0, 0], [1, 0], [2, 1], [2.8, 1], [4.3, 0],
  [4.5, 0], [5.5, 1], [6.3, 1], [7.8, 0]], duration);
const rad = Math.PI / 180;
const motion = scripted(b, t => {
  const k = lift(t), pitch = 2 - 22 * k;
  const out = { 'hips.rot.0.1': pitch, 'chest.waist.0.1': 26 * k };
  // Carry more of the curl at the pelvis. Keep the thighs eight degrees
  // above level at the top with vertical shins and gently pointed toes.
  const f = (4 + 94 * k + pitch) * rad;
  const g = (-6 + 6 * k + pitch) * rad;
  for (const side of ['left', 'right']) {
    const [x, y, z] = R.hip[side];
    const knee = [x, y - TH * Math.cos(f), z + TH * Math.sin(f)];
    const ankle = [x, knee[1] - SH * Math.cos(g), knee[2] + SH * Math.sin(g)];
    const joint = 'feet.' + side;
    knee.forEach((v, i) => out[joint + '.poleLow.' + i] = v);
    ankle.forEach((v, i) => out[joint + '.ankle.' + i] = v);
    out[joint + '.rot.0.1'] = 22 - g / rad;
  }
  return out;
}, duration);
motion.tracks.u = Array.from({ length: 240 }, (_, i) => [+(i/30).toFixed(5), lift(i/30), 'linear']);
s.timeline = { duration, tracks: motion.tracks };
s.pose.deltas = { ...motion.deltas, u: {} };
s.camera.at = s.stillAt = 2.4;
s.keyFrames = [0, 1, 2.4, 3.6, 4.5, 5.9, 6.9, 7.8];
export default s;
