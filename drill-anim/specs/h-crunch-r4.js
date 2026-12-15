import original from './h-crunch-r2.js';
const s=structuredClone(original);
s.id='h-crunch-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
for(const f of Object.values(p.feet))f.floor=.002;

s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
p.shoulders={shift:[0,0,.014]};
p.hips.rot[0][1]=22;
p.chest.body=[[[0,0,1],-14.9]];
s.pose.deltas.up={hips:{rot:[[[0,0,1],17]]},chest:{body:[[[0,0,1],0]]}};
p.pelvis[1]=.12;
t.up.forEach(([,u],i)=>t.k0[i][1]= -7.05-30.95*u);

import {add,mul,cross,nrm} from './_fb3h-body.mjs';
for(const [side,g,k] of [['left',1,1],['right',-1,7]]){
 const foot=p.feet[side];
 foot.at[0]=.445;
 foot.poleLow=[g*.13,.6,.8];
 p.hands[side].elbowTwist=-9.3*g;
 const h=p.hands[side],S=[g*.1879,1.3702,.0098];
 h.poleUp=[0,0,0];
 for(let j=0;j<3;j++){
  const key=side+'Pole'+j;
  s.pose.deltas[key]={hands:{[side]:{poleUp:[0,1,2].map(q=>+(q===j))}}};
  t[key]=[];
 }
 t.up.forEach(([time,u],i)=>{
  const angle=(13+20*u)*Math.PI/180;
  const d=nrm([g*.033,-Math.cos(angle),Math.sin(angle)]);
  const w=add(S,mul(d,.4838));
  const pole=add(add(S,mul(d,.25)),mul(cross(d,[-g,0,0]),.27*g));
  for(let j=0;j<3;j++){
   t['k'+(k+j)][i][1]=w[j];
   t['k'+(k+j+3)][i][1]=d[j];
   t[side+'Pole'+j].push([time,pole[j],'linear']);
  }
 });
}
export default s;


