// Reverse lunge, right then left. Preserve the V5 grasp, both dumbbells,
// the original hanging arm tracks and the two 0.4 s holds.
import old from './h-db-reverse-lunge.js';
import { keys, sg, DEG } from './_home-armfix-r1.mjs';

const spec = structuredClone(old);
spec.id = 'h-db-reverse-lunge-r2';
spec.alignBendPlanes = true;
const { tracks } = spec.timeline;
const step = keys([[0, 0], [.15, 0], [1.30, 1], [2.75, 1], [3.85, 0]], 4);
const down = keys([[0, 0], [.35, 0], [1.90, 1], [2.30, 1], [3.65, 0]], 4);

// Both V5 shoes roll on these vertices between 76 and 81 degrees
// (right 7699, left 2878). Compensate in both horizontal axes for the
// four-degree foot heading, so the toe stays put while the heel rises.
const tip = pitch => -.080866 * Math.sin(pitch * DEG) + .226556 * Math.cos(pitch * DEG);
function set(name, i, value) {
  tracks[name][i][1] = +value.toFixed(7);
}

for (const side of ['left', 'right']) {
  const sign = sg(side), left = side === 'left', phase = left ? 'uL' : 'uR';
  const foot = spec.pose.base.feet[side];
  // Original channels are ankle X, ankle Z, pitch, lift, in that order.
  const k = left ? 28 : 32;
  delete foot.poleLow;
  foot.pole = [sign * .20, .36, .90];
  spec.pose.deltas[phase] = { feet: { [side]: { pole: [sign * .060] } } };
  // Restore the forearm roll after aligning the elbow bend planes.
  spec.pose.base.hands[side].elbowTwist = -sign * 33;
  const heading = foot.heading * DEG;

  for (let i = 0; i < tracks[phase].length; i++) {
    const t = i / spec.fps, moving = left ? t >= 4 : t < 4;
    const u = moving ? step(t) : 0, d = moving ? down(t) : 0;
    const pitch = 67 * u + 14 * d, dz = u * (tip(81) - tip(pitch));
    set(phase, i, u);
    set('k' + k, i, sign * .115 + Math.sin(heading) * dz);
    set('k' + (k + 1), i, -.79 * u + Math.cos(heading) * dz);
    set('k' + (k + 2), i, pitch);
    set('k' + (k + 3), i, .036 * Math.sin(Math.PI * u) + .00005 * u);
  }
}

// Let the hips start to lower as the foot travels. The rear knee never
// needs to snap straight to reach the landing point.
for (let i = 0; i < tracks.down.length; i++) {
  const t = i / spec.fps, u = step(t), d = down(t);
  set('down', i, d);
  set('k1', i, .956 - .075 * u - .373 * d);
  set('k2', i, .008 - .24 * u - .103 * d);
}

spec.reviewed = false;
spec.releaseEligible = false;
export default spec;
