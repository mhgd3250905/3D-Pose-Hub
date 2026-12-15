import original from './h-supine-straddle-upper-back-shift-r2.js';
const s=structuredClone(original);
s.id='h-supine-straddle-upper-back-shift-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands}=s.pose.base;

for(const [key,d] of Object.entries(s.pose.deltas)){
 if(d.pelvis?.[1]===1 || ['left','right'].some(side=>d.hands?.[side]?.wrist?.[1]===1||d.hands?.[side]?.pole?.[1]===1||d.feet?.[side]?.ankle?.[1]===1||d.feet?.[side]?.pole?.[1]===1))
  for(const row of s.timeline.tracks[key])row[1]+=.009;
}
hands.left.normal=[0,0,-1];
hands.right.normal=[0,0,1];
const roll={"left":[[0,-7.8],[19,-9.5],[26,-8.7],[33,-4.9],[48,7.7],[53,9.9],[58,10.6],[74,8.9],[91,10.6],[97,9.9],[104,6.4],[119,-6.3],[126,-9.2],[155,-7.4],[163,-5.5],[171,-2],[206,18],[216,21.3],[225,22.3],[234,21.3],[243,18.4],[282,-3.5],[291,-6.6],[300,-7.8]],"right":[[0,7.8],[9,6.6],[18,3.5],[57,-18.4],[66,-21.3],[75,-22.3],[84,-21.3],[94,-18],[129,2],[137,5.5],[145,7.4],[174,9.2],[181,6.3],[196,-6.4],[203,-9.9],[209,-10.6],[226,-8.9],[242,-10.6],[247,-9.9],[252,-7.7],[267,4.9],[274,8.7],[281,9.5],[300,7.8]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;

