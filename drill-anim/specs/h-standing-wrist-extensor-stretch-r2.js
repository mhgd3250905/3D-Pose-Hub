import original from './h-standing-wrist-extensor-stretch-kn1.js';
const s=structuredClone(original);
s.id='h-standing-wrist-extensor-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-48.3],[240,-48.3]],"right":[[0,-73.4],[66,-75.5],[160,-75.4],[240,-73.4]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
