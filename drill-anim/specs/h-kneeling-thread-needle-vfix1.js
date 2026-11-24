// Thread the palm-up right forearm behind the planted left hand.
import base from './h-kneeling-thread-needle-r2-gc1-hp2.js';

const s = structuredClone(base);
s.id = 'h-kneeling-thread-needle-vfix1';
s.revisionOf = base.id;
const pose = s.pose.base;
pose.hands.right.free.wrist = [-0.24, 0.047, -0.30];
pose.hands.right.plant.clear = 0.006;
s.pose.deltas.k11.hands.right.plant = { clear: 0.030 };

// Keep the toes fixed and shift weight from the knees onto the supporting palm.
pose.feet.left.at[0] = pose.feet.right.at[0] = -1.035;
pose.pelvis[0] = -0.489;
s.pose.deltas.k11.pelvis = [-0.472];
pose.hands.left.clear = 0.008;

// The V5 support wrist begins to rise as the threading palm turns through vertical.
// Mirror its support correction on the way back out of the stretch.
const enter = [[0, 0], [64, 0], [69, 0.30], [75, 0.685], [81, 0.92], [87, 1]];
const exit = [...enter].reverse().map(([frame, weight]) => [240 - frame, weight]);
s.timeline.tracks.palmSupport = [...enter, ...exit].map(([frame, weight]) => [frame / 30, weight, 'linear']);
s.pose.deltas.palmSupport = {
  hands: { left: { clear: -0.012 } },
  pelvis: [-0.447],
};
export default s;
