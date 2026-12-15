import original from './h-triangle-stretch.js';
import { REST } from './_fr14q.mjs';
const s=structuredClone(original);
s.id='h-triangle-stretch-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {feet,hands}=s.pose.base;
const t=i=>s.timeline.tracks['k'+i];
for(const foot of Object.values(feet))foot.ankle[1]+=.0003;
for(const row of t(1))row[1]+=.0003;
// Bring the lower hand to the shin without shortening the straight arm.
const S=REST.shoulder('right');
const depth=t(3)[150][1];
for(let j=0;j<t(3).length;j++){
 const [x,y,z]=S.map((a,i)=>t(17+i)[j][1]-a);
 const dz=.006*t(3)[j][1]/depth;
 const scale=Math.sqrt(1+dz*(2*z-dz)/(x*x+y*y));
 t(17)[j][1]=S[0]+x*scale;
 t(18)[j][1]=S[1]+y*scale;
 t(19)[j][1]-=dz;
 t(22)[j][1]-=.10*t(3)[j][1]/depth;
}
for(const [side,g,k] of [['left',1,5],['right',-1,17]]){
 hands[side].elbowTwist=0;
 s.pose.deltas[side+'Roll']={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[side+'Roll']=t(3).map(([time,v,e])=>[time,-5.3*g-(g===1?2:1.4-4*v/depth)*v/depth,e]);
 for(let j=0;j<t(k).length;j++){
  const v=i=>t(k+i)[j][1];
  const [x,y,z]=[v(3),v(4),v(5)], [a,b,c]=[v(6),v(7),v(8)];
  const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
  const scale=.18*g/Math.hypot(...thumb);
  for(let i=0;i<3;i++)t(k+9+i)[j][1]=v(i)-.234*v(i+3)-scale*thumb[i];
 }
}
export default s;
