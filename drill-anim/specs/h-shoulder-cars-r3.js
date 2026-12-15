import original from './h-shoulder-cars.js';
import { rotV,nrm } from './_fb4a-body.mjs';
const s=structuredClone(original);
s.id='h-shoulder-cars-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {left,right}=s.pose.base.hands;
left.elbowTwist=-50.35;
left.finger=[-.1,-.86,.57];
left.wrist=[.2131,1.065,-.003];
right.elbowTwist=9.4;
// The palm turns outward before the apex. Its thumb edge guides the elbow on both passes.
const track=i=>s.timeline.tracks['k'+i];
for(let j=0;j<track(0).length;j++){
 const v=i=>track(i)[j][1];
 const [x,y,z]=[v(3),v(4),v(5)];
 const u=Math.max(0,Math.min(1,(Math.min(j,480-j)-73)/43));
 const palm=rotV(nrm([1-x*x,-x*y,-x*z]),[x,y,z],-145*u*u*(3-2*u));
 for(let i=0;i<3;i++)track(i+6)[j][1]=palm[i];
 const [a,b,c]=palm;
 const axis=[b*z-c*y,c*x-a*z,a*y-b*x];
 for(let i=0;i<3;i++)track(i+9)[j][1]=v(i)-.234*v(i+3)+.18*axis[i];
}
export default s;
