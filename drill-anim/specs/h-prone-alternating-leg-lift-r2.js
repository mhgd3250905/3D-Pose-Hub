import original from './h-prone-alternating-leg-lift.js';
const s=structuredClone(original);
s.id='h-prone-alternating-leg-lift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
for (const [side,g] of [['left',1],['right',-1]]) {
 s.pose.base.feet[side].poleLow=[g*.09,.5,.6];
 s.pose.base.hands[side].poleUp=[g*.18,1.12,.02];
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-19.6],[240,-19.6]],"right":[[0,19.6],[240,19.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
