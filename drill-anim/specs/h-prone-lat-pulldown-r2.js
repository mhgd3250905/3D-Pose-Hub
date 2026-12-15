import original from './h-prone-lat-pulldown.js';
const s=structuredClone(original);
s.id='h-prone-lat-pulldown-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;
// Keep knees facing the mat and the insteps grounded.
s.pose.base.pelvis[1]=.1364;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 delete foot.pole;
 foot.ankle=[g*.083,.0985,.109];
 foot.poleLow=[g*.083,.5,.6];
 foot.rot=[[[0,0,1],-80]];
}
for(const k of [0,9]){
 t.pull.forEach(([,u],i)=>{
  t['k'+k][i][1]+=.007*(1-u);
  t['k'+(k+1)][i][1]+=.004*(1-u);
 });
}
const roll=[[0,49.9],[9,49.3],[17,44.8],[21,43.9],[22,42.9],[24,39],[28,27.6],[31,20.6],[34,16.2],[37,13.8],[43,12.5],[63,13],[77,12.5],[83,13.5],[86,15.3],[88,17.4],[90,20.3],[92,24.2],[98,39.5],[100,43],[104,44.6],[111,49.4],[120,49.9]];
for(const [side,g] of [['left',1],['right',-1]]){
 const key=side+'ForearmRoll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=[...roll,...roll.slice(1).map(([i,v])=>[i+120,v])].map(([i,v])=>[i/30,g*v,'linear']);
}
export default s;
