import original from './h-upward-dog.js';
const s=structuredClone(original);
s.id='h-upward-dog-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

for(const f of Object.values(feet)){f.pole[1]=-.5;f.ankle[1]=.034;}
const t=k=>s.timeline.tracks['k'+k];
for(let i=0;i<t(0).length;i++){
 const h=.01*(1-s.timeline.tracks.lift[i][1]);
 for(const j of [7,8])t(j)[i][1]*=.99*s.timeline.tracks.lift[i][1]**4;
 t(1)[i][1]+=h;
 t(0)[i][1]+=.13*h;
}


const roll={"left":[[0,83.4],[12,83.3],[17,81.5],[35,68],[50,54.8],[51,54.8],[130,54.8],[145,68],[163,81.5],[168,83.3],[180,83.4]],"right":[[0,-83.4],[12,-83.3],[17,-81.5],[35,-68],[50,-54.8],[51,-54.8],[130,-54.8],[145,-68],[163,-81.5],[168,-83.3],[180,-83.4]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
