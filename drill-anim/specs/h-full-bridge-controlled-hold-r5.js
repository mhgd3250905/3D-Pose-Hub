import original from './h-full-bridge-controlled-hold-r4.js';
const s=structuredClone(original);
s.id='h-full-bridge-controlled-hold-r5';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,70.8],[72,72.2],[96,70.9],[186,70.9],[209,72.2],[236,69.8],[300,70.8]],"right":[[0,-70.8],[72,-72.2],[96,-70.9],[186,-70.9],[209,-72.2],[236,-69.8],[300,-70.8]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
