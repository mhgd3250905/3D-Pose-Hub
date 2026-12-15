import original from './t-side-lying-straight-leg-abduction.js';
const s=structuredClone(original);
s.id='t-side-lying-straight-leg-abduction-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const x=s.pose.base.pelvis[0];
hands.right={mode:'free',frame:'world',wrist:[x+.04,.343,-.012],finger:[0,-.15,.89],normal:[0,-1,0],pole:[x+.09,.55,-.24]};
delete s.qa.touch;
import {REST} from './_home-armfix-r1.mjs';
const H=REST.hip('right'),T=s.timeline.tracks;
for(let i=0;i<T.lift.length;i++){
 const d=H.map((v,j)=>T['k'+j][i][1]-v);
 d[0]-=.045*(1-T.lift[i][1]);
 for(let j=0;j<3;j++)T['k'+j][i][1]=H[j]+d[j]*.8256/Math.hypot(...d);
}
hands.left.elbowTwist=21.7;
hands.right.elbowTwist=-20;
export default s;
