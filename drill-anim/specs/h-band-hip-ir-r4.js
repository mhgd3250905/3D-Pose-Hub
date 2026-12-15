// Compensate for the changing contour of the outside of the thigh
// through the middle of the rotation. Keep the leg and strap trajectories.
import original from './h-band-hip-ir-r3.js';
const s=structuredClone(original);
s.id='h-band-hip-ir-r4';
s.pose.base.hands.right.palmAt[1]=0;
delete s.pose.deltas.turn;
s.pose.deltas.palmHeight={hands:{right:{palmAt:[{},1]}}};
s.timeline.tracks.palmHeight=s.timeline.tracks.turn.map(([t,u,e])=>
  [t,.60135-.00335*u+.0044*u*(1-u),e]);
export default s;
