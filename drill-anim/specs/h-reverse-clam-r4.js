import original from './h-reverse-clam-r2.js';
const s=structuredClone(original);
s.id='h-reverse-clam-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const x=s.pose.base.pelvis[0];
hands.right={mode:'free',frame:'world',wrist:[x+0.04,0.333,-.012],finger:[0,-0.15,.89],normal:[0,-1,0],pole:[x+.09,.55,-.24],relax:1};
delete s.qa.touch;
s.pose.base.pelvis[1]+=.002;
feet.left.ankle[0]+=.005;

import {REST,TH,SH} from './_home-armfix-r1.mjs';
import {qAxis,qRot} from './_fb3h-body.mjs';
hands.left.elbowTwist=19;
hands.right.elbowTwist=-19.4;
const T=s.timeline.tracks;
const H=REST.hip('right');
const axis=[.057,-.313,.262];
const K=H.map((v,j)=>v+axis[j]*TH/Math.hypot(...axis));
const d=K.map((v,j)=>T['k'+j][0][1]-v);
for(let i=0;i<T.lift.length;i++){
 const v=qRot(qAxis(axis,T.k3[i][1]),d);
 for(let j=0;j<3;j++){
  T['k'+j][i][1]=K[j]+v[j]*SH/Math.hypot(...d);
  T['k'+(j+4)][i][1]=K[j];
 }
}
export default s;
