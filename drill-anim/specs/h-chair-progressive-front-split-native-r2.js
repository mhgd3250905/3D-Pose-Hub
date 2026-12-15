import original from './h-chair-progressive-front-split-native-gc1.js';

const spec = structuredClone(original);
spec.id = 'h-chair-progressive-front-split-native-r2';
const base = spec.pose.base;
// Land the entire palm on the seat, away from the inside edge.
base.hands.left = {mode:'free', frame:'world', palmAt:[.38,.4545,.30],
  finger:[.15,0,1], normal:[0,-1,0], pole:[.1,.7,-.3], relax:0};
const tracks = spec.timeline.tracks;
for (const [i, [, phase]] of tracks.split.entries()) {
  const lift = .0105 - .011 * phase + .0068 * phase * (1 - phase);
  tracks.k1[i][1] += lift;
  tracks.k5[i][1] += lift;
  tracks.k8[i][1] += lift;
  tracks.k17[i][1] += .014 + .032 * phase;
}
export default spec;

