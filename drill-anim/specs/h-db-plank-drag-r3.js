// Preserve two three-second, right-hand-only drags. Support is the
// native left palm and the two V5 shoe tips throughout the cycle.
import original from './h-db-plank-drag.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA } from './_fb3h-body.mjs';

const spec = structuredClone(original);
spec.id = 'h-db-plank-drag-r3';
spec.revisionOf = original.id;
const slide = keys([[0, 0], [.3, 0], [1.4, 1], [1.7, 1], [2.8, 0]], 3);
const left = {
  mode: 'free', frame: 'world', wrist: [-.012, .0281, .195],
  finger: [-.998630, -.051285, -.010434], normal: [.052336, -.978582, -.199095],
  pole: [.26, .29, .36], relax: 0,
};
// The fixed WebXR right-hand plate is hexagonal with 42 mm radius.
// Orient the shaft along world X. The lowest vertex lies 14 degrees
// from vertical, and the shaft sits 81.478 mm below the wrist.
const y = .081478 + .042 * Math.cos(14 * Math.PI / 180) + .0002;
const right = {
  mode: 'free', frame: 'world', wrist: t => [.035, y, -.365 + .415 * slide(t)],
  finger: [-.4933484, -.8144246, -.3054831], normal: [.0256107, -.3646461, .9307939],
  pole: [.45, .29, -.42], elbowTwist: 55,
};
const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -11.8]] };
const [sx, sy, sz] = bodyX([0, 0, 0], hips).shoulder('left');
const arm = reach(UA, FA, 175);
const pelvis = [-sx, .0281 + Math.sqrt(arm ** 2 - .012 ** 2 - (.195 - sz) ** 2) - sy, 0];
const [hx, hy, hz] = bodyX(pelvis, hips).hip('left');
const pitch = 57, r = pitch * Math.PI / 180;
const ay = .0002 + .0818124 * Math.cos(r) + .2261355 * Math.sin(r);
const ax = hx + Math.sqrt(reach(TH, SH, 175) ** 2 - (hy - ay) ** 2 - (.18 - hz) ** 2);
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: [ax, ay, sign * .18],
  rot: [[[1, 0, 0], pitch], [[0, 1, 0], -90]], pole: [.82, -.35, sign * .13],
});
const motion = build(6, {
  pelvis, hips, hands: { left, right }, feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { drag: original.timeline.tracks.drag });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;
// Small finger-base rotations seat the five native fingertips on the mat.
for (const hand of spec.v5r2.hands.left) {
  [4.09, 2.04, 1.84, 9.51, 5.17].forEach((u, i) => { hand[4 * i] = u; });
}
export default spec;
