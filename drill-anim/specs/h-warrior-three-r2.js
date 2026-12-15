import original from './h-warrior-three.js';
const s=structuredClone(original);
s.id='h-warrior-three-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Allow for the low point of the free heel at the start and end.
for(const row of s.timeline.tracks.k30)row[1]+=.0003;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-45.2],[12,-45.3],[23,-48.7],[27,-48.7],[31,-46.6],[44,-34.8],[49,-32.7],[54,-32],[128,-32.1],[137,-35.4],[149,-46.6],[153,-48.7],[157,-48.7],[168,-45.3],[180,-45.2]],"right":[[0,45.2],[12,45.2],[23,48.7],[27,48.7],[31,46.5],[44,34.8],[49,32.7],[54,32],[128,32.1],[137,35.4],[149,46.5],[153,48.7],[157,48.7],[168,45.2],[180,45.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
