import original from './h-warrior-one.js';
const s=structuredClone(original);
s.id='h-warrior-one-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {feet,hands}=s.pose.base;
const t=i=>s.timeline.tracks['k'+i];

// Follow the straight rear knee as the pelvis descends.
feet.right.pole=[0,.48,.465];
s.pose.deltas.rearKnee={feet:{right:{pole:[1]}}};
s.timeline.tracks.rearKnee=t(3).map(([time,v,e])=>[time,.52+.2*v,e]);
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
