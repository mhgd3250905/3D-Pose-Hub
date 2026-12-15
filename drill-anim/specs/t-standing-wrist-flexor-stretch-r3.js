import original from './t-standing-wrist-flexor-stretch.js';
const s=structuredClone(original);
s.id='t-standing-wrist-flexor-stretch-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Bring both hands back together while keeping the right elbow soft.
const {right}=s.pose.base.hands;
right.wrist[2]-=.0037;
right.poleUp=[.13,1.32,.1];
for(const r of s.timeline.tracks.k8)r[1]-=.0037;
// Rest the supporting fingers against the opposite hand.
for(const r of s.timeline.tracks.k6)r[1]+=.0015;
for(const r of s.timeline.tracks.k8)r[1]+=.0031;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-56.9],[22,-57.2],[45,-65.4],[54,-66.8],[199,-66.8],[206,-65.2],[224,-57.3],[240,-56.9]],"right":[[0,21.1],[240,21.1]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
