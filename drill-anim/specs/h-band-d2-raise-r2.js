import source from './h-band-d2-raise.js';
const s=structuredClone(source);
s.id='h-band-d2-raise-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
// Track the palm roll with the forearm during the final outward reach.
s.pose.base.hands.left.elbowTwist=-30;
s.pose.base.hands.right.elbowTwist=0;
s.pose.deltas.forearm={hands:{right:{elbowTwist:1}}};
s.timeline.tracks.forearm=s.timeline.tracks.raise.map(([t,p,e])=>{
  const u=Math.max(0,Math.min(1,(p-.22)/.40));
  return [t,18+53*u*u*(3-2*u),e];
});
export default s;
