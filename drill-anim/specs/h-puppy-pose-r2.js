import original from './h-puppy-pose.js';
const s=structuredClone(original);
s.id='h-puppy-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Pitch the shoe about its own transverse axis before turning it along the shin.
for(const foot of Object.values(s.pose.base.feet)){
  foot.ankle[0]=.65677;
  foot.ankle[1]=.0507;
  foot.rot=[[[1,0,0],155],[[0,1,0],-90]];
}
// The palms stay planted while the chest descends between straight arms.
const roll=[[0,25.8],[12,25.6],[18,23.1],[25,15.8],[41,-7],[46,-11.2],[51,-12.6],[129,-12.6],[134,-11.2],[139,-7],[155,15.8],[162,23.1],[168,25.6],[180,25.8]];
for(const side of ['left','right']){
  s.pose.base.hands[side].elbowTwist=0;
  const key=side+'ForearmRoll';
  s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
  s.timeline.tracks[key]=roll.map(([i,v])=>[i/30,side==='left'?v:-v,'linear']);
}
export default s;
