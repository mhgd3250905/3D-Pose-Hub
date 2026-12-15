import original from './t-hollow-flutter-kick-r4.js';
const s=structuredClone(original);
s.id='t-hollow-flutter-kick-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
for(const [side,g] of [['left',1],['right',-1]]){
 const hand=s.pose.base.hands[side];
 hand.poleUp=[g*.18,1.08,-.18];
 hand.wrist=[g*.295,1.02,.307];
}
// Place the lowest point of the lumbar curve on the mat.
s.pose.base.pelvis[1]+=.0098;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-13.6],[180,-13.6]],"right":[[0,13.6],[180,13.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
