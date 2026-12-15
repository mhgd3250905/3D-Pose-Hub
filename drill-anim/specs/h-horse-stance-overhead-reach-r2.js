import original from './h-horse-stance-overhead-reach.js';
const s=structuredClone(original);
s.id='h-horse-stance-overhead-reach-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep the elbow behind the palm's thumb edge throughout the sweep.
for(const [side,g,k] of [['left',1,4],['right',-1,16]] ){
 const track=i=>s.timeline.tracks['k'+(k+i)];
 for(let j=0;j<track(0).length;j++){
  const v=i=>track(i)[j][1];
  const [x,y,z]=[v(3),v(4),v(5)], [a,b,c]=[v(6),v(7),v(8)];
  const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
  const scale=.18*g/Math.hypot(...thumb);
  for(let i=0;i<3;i++)track(i+9)[j][1]=v(i)-.234*v(i+3)-scale*thumb[i];
 }
 s.pose.base.hands[side].elbowTwist=-9.3*g;
}
export default s;
