import original from './h-elbow-lever-prep.js';
const s=structuredClone(original);
s.id='h-elbow-lever-prep-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
for(const [side,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[side];
 h.at[1]=g*.165;
 h.pole[2]=g*.165;
 h.finger=[-.64,g*.77];
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,51],[18,50.4],[41,43.7],[51,42.6],[133,42.7],[161,50.2],[180,51]],"right":[[0,-51],[18,-50.4],[41,-43.7],[51,-42.6],[133,-42.7],[161,-50.2],[180,-51]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
