import original from './h-db-floor-pullover.js';
const s=structuredClone(original);
s.id='h-db-floor-pullover-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import supported from './h-db-floor-fly-lfx1.js';
const b=s.pose.base;
for(const k of ['pelvis','hips','chest'])b[k]=structuredClone(supported.pose.base[k]);
const T=s.timeline.tracks;
// Translate both cupped hands and elbow targets with the supported shoulders.
for(const start of [0,9,12,21]){
  T['k'+start].forEach(k=>k[1]+=.0024);
  T['k'+(start+1)].forEach(k=>k[1]-=.0298);
}
b.hands.left.elbowTwist=-21.8;
b.hands.right.elbowTwist=21.8;
// Centre the shaft between the palms. Rest the inner face on the fingertips.
s.props[1].offset=[-.078176,-.046990,.001424];
s.props[1].rot=[[[0,.443056,.896494],5.64063]];
export default s;
