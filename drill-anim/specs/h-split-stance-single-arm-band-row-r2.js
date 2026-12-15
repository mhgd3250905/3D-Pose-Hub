import original from './h-split-stance-single-arm-band-row.js';
const s=structuredClone(original);
s.id='h-split-stance-single-arm-band-row-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Keep the wrist and elbow targets. Transfer grip roll into the forearm,
// especially as the elbow nears extension at the start of each pull.
const hands=s.pose.base.hands;
hands.left.elbowTwist=-15.3;
hands.right.elbowTwist=0;
s.pose.deltas.roll={hands:{right:{elbowTwist:1}}};
s.timeline.tracks.roll=s.timeline.tracks.pull.map(([t,p])=>
  [t,16+2*p+24.2/(1+8*p)**1.5,'linear']);
export default s;
