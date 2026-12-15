// Unloaded warm-up, two four-second cycles. Keep the original phases and
// palm shape while using the current shoulder, hip and lower-leg geometry.
import old from './t-quadruped-straight-leg-raise.js';
import { support } from './_quad-support-r3.mjs';
import { TH, SH, reach } from './_fb4a-body.mjs';
import { add, build, DEG, keys } from './_home-armfix-r1.mjs';

const { base, body, leg } = support(.0568);
const left = leg('left');
const leftY = .17605;
left.ankle = add(left.pole, [-Math.sqrt(SH ** 2 - (leftY - left.pole[1]) ** 2), leftY - left.pole[1], 0]);
left.rot[0][1] = 78;

// The resting toe just grazes the mat. Stop the ankle near shoulder height
// with a quiet pelvis and keep a small, constant bend in the working knee.
const kick = keys([[0, 0], [.2, 0], [1.6, 1], [2.3, 1], [3.8, 0]], 4);
const hip = body.hip('right'), length = reach(TH, SH, 177.5);
const rest = -16.48, peak = 5.2;
const right = {
  mode: 'free', frame: 'world', pole: [hip[0], -.8, hip[2]],
  ankle(t) {
    const a = (rest + (peak - rest) * kick(t)) * DEG;
    return add(hip, [-length * Math.cos(a), length * Math.sin(a), 0]);
  },
  rot: [[[1, 0, 0], t => 86 + 6 * kick(t)], [[0, 1, 0], 90]],
};
const motion = build(8, { ...base, feet: { left, right } }, { kick, hinge: () => -78 });
export default {
  ...old, id: 't-quadruped-straight-leg-raise-r2', revisionOf: old.id,
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration: 8, tracks: motion.tracks },
  v6: { forefoot: { left: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
