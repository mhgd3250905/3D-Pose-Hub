import original from './h-warrior-two.js';
import { REST } from './_fb4a-body.mjs';
const s=structuredClone(original);
s.id='h-warrior-two-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {feet,hands}=s.pose.base;
const t=i=>s.timeline.tracks['k'+i];

// Ease the rear ankle while keeping the front knee stacked and both soles flat.
const shift=.019;
feet.right.at[0]+=shift;
feet.right.heading=18;
feet.right.pole=[-.03,.48,.55];
const hip=REST.hip('right');
for(let j=0;j<t(0).length;j++){
 const u=t(3)[j][1]/8;
 t(0)[j][1]+=shift*(1-u)/2;
 const x=t(0)[j][1]+hip[0]-feet.right.at[0];
 t(1)[j][1]=.084+Math.sqrt(.8252**2-x*x)+REST.pelvis[1]-hip[1];
}
for(const [side,g,k] of [['left',1,4],['right',-1,16]]){
 hands[side].elbowTwist=-9.4*g;
 for(let j=0;j<t(k).length;j++){
  const v=i=>t(k+i)[j][1];
  const [x,y,z]=[v(3),v(4),v(5)], [a,b,c]=[v(6),v(7),v(8)];
  const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
  const scale=.18*g/Math.hypot(...thumb);
  for(let i=0;i<3;i++)t(k+9+i)[j][1]=v(i)-.234*v(i+3)-scale*thumb[i];
 }
}
export default s;
