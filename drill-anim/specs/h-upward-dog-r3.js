import original from './h-upward-dog.js';
const s=structuredClone(original);
s.id='h-upward-dog-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

for(const f of Object.values(feet)){f.pole[1]=-.5;f.ankle[1]=.034;}
const t=k=>s.timeline.tracks['k'+k];
for(let i=0;i<t(0).length;i++){
 const h=.01*(1-s.timeline.tracks.lift[i][1]);
 for(const j of [7,8])t(j)[i][1]*=.99*s.timeline.tracks.lift[i][1]**4;
 // Leave a small elbow bend at full lift so palm targets stay reachable.
 t(1)[i][1]+=h-.00096*s.timeline.tracks.lift[i][1]**4;
 t(0)[i][1]+=.13*h;
}


// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,83.4],[12,83.3],[17,81.5],[51,55.6],[129,55.6],[163,81.5],[168,83.3],[180,83.4]],"right":[[0,-83.4],[12,-83.3],[17,-81.5],[51,-55.6],[129,-55.6],[163,-81.5],[168,-83.3],[180,-83.4]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
