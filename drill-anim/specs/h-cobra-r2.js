import original from './h-cobra.js';
const s=structuredClone(original);
s.id='h-cobra-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
s.pose.base.pelvis[1]=.1364;
for(const p of t.k0)p[1]=0;
for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].ankle=[g*.083,.0985,.109];
 feet[side].poleLow=[g*.083,.5,.6];
 hands[side].elbowTwist=g*54.4;
}

t.roll=t.up.map(([time,u])=>[time,1-(1-u)**2,'linear']);
s.pose.deltas.roll={hands:{left:{elbowTwist:60.2},right:{elbowTwist:-60.2}}};
export default s;
