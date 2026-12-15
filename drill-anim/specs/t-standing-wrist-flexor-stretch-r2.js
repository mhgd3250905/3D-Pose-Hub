import original from './t-standing-wrist-flexor-stretch.js';
const s=structuredClone(original);
s.id='t-standing-wrist-flexor-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Bring both hands back together while keeping the right elbow soft.
const {right}=s.pose.base.hands;
right.wrist[2]-=.0037;
right.poleUp=[.13,1.32,.1];
for(const r of s.timeline.tracks.k8)r[1]-=.0037;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-57.9],[22,-58.2],[45,-66],[54,-67.4],[199,-67.4],[206,-65.8],[224,-58.3],[240,-57.9]],"right":[[0,21.1],[240,21.1]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
