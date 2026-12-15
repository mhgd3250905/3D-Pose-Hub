// Bilateral seated toe raises. Keep the original two 0.8 s holds.
// The heel is a rolling contact, so the ankle moves as the shoe tilts.
import old from './h-chair-seated-toe-raise.js';
import { armDir, armWrist, build, DEG, keys, sg } from './_home-armfix-r1.mjs';

const raise = keys([
  [0, 0], [.3, 0], [1.3, 1], [2.1, 1], [3.1, 0],
  [3.5, 0], [4.5, 1], [5.3, 1], [6.3, 0],
], 7);
const hand = s => ({
  ...old.pose.base.hands[s], wrist: armWrist(s, 5, 11, .482),
  finger: armDir(s, 5, 7), relax: 1,
});

// Lower heel envelope on the R3 shoe, in millimetres below and behind
// the ankle. Use the active point for height and the middle of the tread
// for the fore-aft pivot. The knee stays over the centre of the ankle arc.
const sole = [[84.021, 39.295], [83.915, 42.240], [83.811, 43.501], [83.705, 44.027], [83.495, 44.869]];
const foot = s => ({
  mode: 'free', frame: 'world', pole: [sg(s) * .106, .75, 1],
  ankle(t) {
    const a = 30 * raise(t) * DEG, c = Math.cos(a), d = Math.sin(a);
    const h = Math.max(...sole.map(([down, rear]) => down * c + rear * d));
    const [down, rear] = sole[2];
    return [sg(s) * .106, (h + .18) / 1000, .448 + (rear * (c - 1) - down * d) / 1000];
  },
  rot: [[[1, 0, 0], t => -30 * raise(t)]],
});

const g = build(7, {
  ...old.pose.base, pelvis: [0, .5403, .02],
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { toe: raise });
export default {
  ...old, id: 'h-chair-seated-toe-raise-r2', revisionOf: old.id, breath: 0,
  timeline: { duration: 7, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
