import original from './h-full-bridge-controlled-hold-r4.js';
const s=structuredClone(original);
s.id='h-full-bridge-controlled-hold-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Lift the back by 5 mm at rest and allow for the lumbar curve during roll-down.
for(const row of s.timeline.tracks.k1){
 const f=row[0]*30;
 const rest=Math.max(0,Math.min(1,(.20-row[1])/.07));
 const rollDown=Math.exp(-(((f-265.4)/5.2)**2));
 row[1]+=.0053*rest+.0071*rollDown;
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,71],[72,72.2],[96,70.9],[186,70.9],[209,72.2],[236,69.8],[264,71.2],[300,71]],"right":[[0,-71],[72,-72.2],[96,-70.9],[186,-70.9],[209,-72.2],[236,-69.8],[264,-71.2],[300,-71]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
