import original from './h-standing-side-crunch.js';
const s=structuredClone(original);
s.id='h-standing-side-crunch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Spread fingertips along the back of the head without interlacing the meshes.
for(const [side,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[side];
 h.wrist=[.152*g,1.566,-.061];
 h.finger=[-.88*g,.38,-.28];
 h.poleUp=[.62*g,1.38,-.035];
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-32.8],[180,-32.8]],"right":[[0,32.8],[180,32.8]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
