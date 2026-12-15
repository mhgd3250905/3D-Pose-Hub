// Maintain the shoulder curl and alternate a side bend to each heel.
import original from './h-alternating-heel-touch.js';
import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const sideBend = keys([[0, 0], [.9, 1], [1.2, 1], [2, 0], [2.9, -1], [3.2, -1]], 4);
// The top of the existing mat is 6 mm above the ground.
const floor = original.props[0].at[1] + .0002;
function foot(sign) {
  return { mode: 'floor', at: [.328, sign * .128], heading: 90, pitch: 0,
    floor, pole: [.16, .8, sign * .106] };
}
function hand(sign) {
  const reach = t => sign * sideBend(t);
  // The two V6 hand meshes differ slightly at the distal fingertips.
  // Match each heel independently and clear it again on the return.
  return { mode: 'free', frame: 'world',
    wrist: t => [.05 + (.0944 - sign * .00014) * reach(t), .077, sign * (.214 - .019 * reach(t))],
    finger: [1, -.12, -.24 * sign], normal: [0, -1, 0],
    pole: [-.26, .155, sign * .46] };
}
const motion = build(duration, {
  pelvis: [0, .1235, 0], hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], -22], [[0, 1, 0], t => 19 * sideBend(t)]] },
  hands: { right: hand(1), left: hand(-1) }, feet: { right: foot(1), left: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: t => Math.abs(sideBend(t)) });
export default {
  ...original, id: 'h-alternating-heel-touch-r2', revisionOf: original.id, breath: 0,
  alignBendPlanes: true,
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0, 1, 2, 3, 4, 5, 6, 7], reviewed: false, releaseEligible: false,
};
