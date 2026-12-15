import original from './h-sumo-shoulder-twist.js';
const s=structuredClone(original);
s.id='h-sumo-shoulder-twist-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const t=i=>s.timeline.tracks['k'+i];
for(const [side,g,k] of [['left',1,2],['right',-1,14]]){
 const f=s.pose.base.feet[side];
 delete f.thighTwist;
 delete f.kneeTwist;
 for(let j=0;j<t(k).length;j++){
  const put=(d,v)=>t(k+d)[j][1]=v;
  put(0,.298*g);put(1,.551);put(2,.202);
  put(3,.16*g);put(4,-.96);put(5,.24);
  put(9,.465*g);put(10,.77);put(11,.15);
  put(6,.81*g);put(7,-.48);put(8,-.42);
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,56.6],[17,56.8],[35,62.7],[74,62.8],[80,61.6],[91,56.8],[109,55.8],[125,47.9],[132,46.4],[155,46.5],[160,48.2],[170,54.3],[175,56.1],[195,56.6]],"right":[[0,-56.6],[21,-56],[38,-47.9],[45,-46.4],[69,-46.7],[87,-55.8],[105,-57],[117,-61.7],[123,-62.8],[162,-62.7],[178,-56.8],[195,-56.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
