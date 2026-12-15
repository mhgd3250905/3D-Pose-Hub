import original from './h-prone-w-raise.js';
const s=structuredClone(original);
s.id='h-prone-w-raise-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

for(const foot of Object.values(feet))foot.poleLow[2]=.6;
s.pose.base.pelvis[1]-=.005;
for(const key of ['k6','k18'])for(const row of s.timeline.tracks[key])row[1]-=.006;
for(const [side,g] of [['left',1],['right',-1]]){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=s.timeline.tracks.lift.map(([t,v])=>[t,g*(10.9-14.3*v),'linear']);
}
export default s;
