import original from './h-bilateral-upper-back-hug-lfx3.js';
const s=structuredClone(original);
s.id='h-bilateral-upper-back-hug-lfx4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The original poles already encode the reach. Let the hinges follow those planes.
for(const name of ['r3_left_upperArmTwist','r3_right_upperArmTwist','et2_left_elbowTwist','et3_right_elbowTwist']){
 delete s.timeline.tracks[name];
 delete s.pose.deltas[name];
}
for(const h of Object.values(s.pose.base.hands)){
 delete h.upperArmTwist;
 delete h.elbowTwist;
}
// Maintain the two inward-facing grasps as the upper back rounds.
for(const [side,start,hold] of [['left',-77.7,-75.8],['right',143.1,146.1]]){
 const name=side+'ForearmRoll';
 s.pose.base.hands[side].elbowTwist=0;
 s.pose.deltas[name]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[name]=[[0,start,'linear'],[.8,start,'linear'],[2.3,hold,'linear'],[5.7,hold,'linear'],[7.2,start,'linear'],[8,start,'linear']];
}
// Match the final kinematic correction to frame zero (legacy endpoint differed by .00103).
const correction=s.timeline.tracks.kn1h;
correction.at(-1)[1]=correction[0][1];
export default s;
