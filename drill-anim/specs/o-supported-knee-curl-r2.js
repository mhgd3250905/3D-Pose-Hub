import original from './o-supported-knee-curl-et1-kn1.js';
const s=structuredClone(original);
s.id='o-supported-knee-curl-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
b.hands.left.palmAt=[.35,.993,.006];
b.hands.left.pole=[.46,1.1,-.45];
b.hands.left.elbowTwist=45;
b.hands.right.elbowTwist=62;
import {SH,DEG} from './_home-armfix-r1.mjs';
// Sweep the ankle about a fixed knee without lifting the thigh.
const T=s.timeline.tracks;
for(let i=0;i<T.pump.length;i++){
  const u=T.pump[i][1],a=(12+101*u)*DEG;
  T.k1[i][1]=.5006-SH*Math.cos(a);
  T.k2[i][1]=.014-SH*Math.sin(a);
  T.k3[i][1]=-3+108*u;
}
export default s;
