// Two supported mini squats with the original 0.4 s pauses and chair.
import old from './o-supported-mini-squat-kn1.js';
import { build, keys } from './_home-armfix-r1.mjs';

const down = keys([[0, 0], [.4, 0], [1.9, 1], [2.3, 1], [3.7, 0]], 4);

// Keep the newer standing height but restore the authored 65 mm descent
// and 40 mm sit-back. The knees stay soft at the top of each repetition.
const pelvis = t => [0, .954 - .065 * down(t), .012 - .04 * down(t)];
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 3 + 12 * down(t)]] };

// Use the same stance and 8-degree turnout. At the bottom, each knee
// projects onto its own shoe's forward line.
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: [sign * .15, .08435, 0],
  rot: [[[0, 1, 0], sign * 8]], pole: [sign * .4736, .6, 1],
});

// The V6 palm pads differ slightly in thickness. Set each against the
// top edge of the backrest and tuck the elbows closer to the torso.
const hand = sign => ({
  mode: 'free', frame: 'world', palmAt: [sign * .16, sign > 0 ? .9927 : .9923, .38],
  finger: [0, 0, 1], normal: [0, -1, 0], pole: [sign * .36, .95, -.05], elbowTwist: sign * 40,
});

const g = build(8, {
  pelvis, hips, hands: { left: hand(1), right: hand(-1) }, feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { down });

export default {
  ...old, id: 'o-supported-mini-squat-r2', revisionOf: old.id, fps: 30, alignBendPlanes: true,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
