import original from './h-boat-pose.js';
const s=structuredClone(original);
s.id='h-boat-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Level both shins at the hold. As the leg lifts, the toe rotates up with the shin.
const T=s.timeline.tracks;
for(const [key,d] of Object.entries(s.pose.deltas)){
  const foot=d.feet?.left||d.feet?.right;
  if(d.pelvis?.[1]===1 || Object.values(d.hands||{}).some(h=>h.wrist?.[1]===1 || h.pole?.[1]===1)){
    // Follow the changing contact patch beneath the pelvis.
    T[key].forEach((point,i)=>point[1]+=.0032*Math.sin(Math.PI*T.hold[i][1]));
  }
  if(!foot)continue;
  T[key].forEach((point,i)=>{
    const u=T.hold[i][1];
    if(foot.ankle?.[0]===1)point[1]-=.0357*u;
    if(foot.ankle?.[1]===1)point[1]+=.0008+.0153*u;
    if(foot.rot)point[1]=66*u;
  });
}
for(const hand of Object.values(s.pose.base.hands))hand.elbowTwist=0;
s.pose.deltas.forearm={hands:{left:{elbowTwist:1},right:{elbowTwist:-1}}};
T.forearm=T.hold.map(([t,u])=>[t,-49.1+3.3*u+1.25*Math.sin(Math.PI*u),'linear']);
export default s;
