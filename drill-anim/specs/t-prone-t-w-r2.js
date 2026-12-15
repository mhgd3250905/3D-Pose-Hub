import original from './t-prone-t-w.js';
const s=structuredClone(original);
s.id='t-prone-t-w-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

s.pose.base.pelvis[1]=.1364;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 foot.ankle=[g*.083,.0985,.109];
 foot.poleLow=[g*.083,.5,.6];
 hands[side].elbowTwist=0;
}
for(const k of [3,15]){
 t.lift.forEach(([,u],i)=>{
  const v=Math.abs(t['k'+k][i][1]);
  const w=Math.max(0,Math.min(1,(v-.54)/.12));
  t['k'+(k+2)][i][1]-=.004*w+.008*(1-w)*(1-u);
  t['k'+(k+11)][i][1]+=.15*w;
 });
}

s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
const roll=[[0,-73.1],[130,-72.8],[132,-71.6],[134,-68.9],[135,-66.3],[136,-62.5],[137,-57.1],[138,-50.1],[141,-23.3],[142,-15.5],[144,-3.4],[145,1.3],[146,4.8],[147,7.3],[148,9.1],[150,10.4],[157,8.8],[173,0.1],[180,-1.3],[242,-1.2],[248,1],[262,9.4],[266,10.4],[268,10.1],[270,7.3],[271,4.8],[272,1.3],[273,-3.4],[275,-15.5],[276,-23.3],[279,-50.1],[280,-57.1],[281,-62.5],[282,-66.3],[283,-68.9],[285,-71.6],[287,-72.8],[300,-73.1]];
for(const [side,g] of [['left',1],['right',-1]]){
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=roll.map(([i,v])=>[i/30,g*v,'linear']);
}
export default s;
