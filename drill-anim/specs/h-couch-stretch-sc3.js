// The forward thigh comes close to the right fingertips as the pelvis
// returns. Follow the hip contour without letting the hand enter the thigh.
import previous from './h-couch-stretch-sc2.js';

const spec = structuredClone(previous);
spec.id = 'h-couch-stretch-sc3';
spec.pose.base.hands.right.wrist[0] = -.1757;
spec.pose.deltas.handFit = {hands:{right:{wrist:[-.1695]}}};
spec.timeline.tracks.handFit = [
  [0,0],[.60,0],[.90,1],[2.20,.73],[3.80,.67],[5.60,.73],[6.90,1],[7.20,0],
];
export default spec;
