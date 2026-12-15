import original from './t-prone-y-raise-r2.js';
const s=structuredClone(original);
s.id='t-prone-y-raise-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const T=s.timeline.tracks;
export default s;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
for(const foot of Object.values(feet)){
 foot.ankle[1]=.0965;
 foot.ankle[2]=.100;
 foot.rot[0][1]=-67.7;
 foot.poleLow[2]=.6;
}
hands.left.elbowTwist=-10.05;
hands.right.elbowTwist=10.05;
for(const [i,[,u]] of T.lift.entries()){
 T.k1[i][1]*=.3;
 T.k2[i][1]*=.3;
 for(const k of [4,16])T['k'+k][i][1]+=.0084*u;
 for(const k of [5,17])T['k'+k][i][1]+=.007*u;
}

