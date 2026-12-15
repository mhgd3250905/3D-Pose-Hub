// Keep the original two nods and their holds. Use the calibrated support
// geometry on the mat at y = 0.
import old from './t-quadruped-neck-control.js';
import { support } from './_quad-support-r3.mjs';
import { SH } from './_fb4a-body.mjs';
import { build } from './_home-armfix-r1.mjs';

const { base, leg } = support(.0568);
const feet = {};
for (const side of ['left', 'right']) {
  const foot = leg(side);
  const [x, y, z] = foot.pole, ankleY = .17605;
  foot.ankle = [x - Math.sqrt(SH ** 2 - (ankleY-y) ** 2), ankleY, z];
  foot.rot[0][1] = 78;
  feet[side] = foot;
}
const { duration } = old.timeline;
const motion = build(duration, { ...base, feet }, { hinge: () => -78 });
export default {
  ...old, id: 't-quadruped-neck-control-r2', revisionOf: old.id,
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration, tracks: { ...motion.tracks, stretch: old.timeline.tracks.stretch } },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
