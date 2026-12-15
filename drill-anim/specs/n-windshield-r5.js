import original from './n-windshield-r4.js';
const s=structuredClone(original);
s.id='n-windshield-r5';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
export default s;
s.pose.base.hips.rot[0][1]=0;
s.pose.base.chest.waist[0][1]=2.1;
for(const [i,row] of s.timeline.tracks.k1.entries())row[1]=-s.timeline.tracks.k0[i][1];
for(const [side,g] of [['left',1],['right',-1]]){
 hands[side].palmAt[1]=.007;
 hands[side].elbowTwist=-9.5*g;
}
s.pose.base.pelvis[1]+=.0035;
s.pose.base.chest.waist[0][1]+=.65;
