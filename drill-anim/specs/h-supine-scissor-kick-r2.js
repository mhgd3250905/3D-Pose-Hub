import original from './h-supine-scissor-kick.js';
const s=structuredClone(original);
s.id='h-supine-scissor-kick-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;

s.solveShoulders=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:"chest",scapulaShift:true,headFlexDeg:-7};
p.shoulders={shift:[0,0,.013]};
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[.056,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-7.1*g};
p.pelvis[1]=.113;
p.hips.rot[0][1]=17.8;

p.pelvis[0]=0;
p.chest.body=[[[0,0,1],-14.95]];
p.chest.waist=[[[0,0,1],-2.6]];
import {bodyX,TH,SH} from './_fb3h-body.mjs';
const body=bodyX(p.pelvis,p.hips);


for(const [side,g,k] of [['left',-1,0],['right',1,5]]){
 const H=body.hip(side),f=p.feet[side];
 delete f.poleLow;
 f.frame='world';f.pole=[H[0]+.38,.85,H[2]+g*.36];
 f.rot=[[[0,1,0],90],[[0,0,1],0],[[1,0,0],g*13],[[0,1,0],0]];
 s.pose.deltas['k'+(k+3)]={feet:{[side]:{rot:[{},[{},1]]}}};
 s.pose.deltas['k'+(k+4)]={feet:{[side]:{rot:[{},{},{},[{},1]]}}};
 t.effort.forEach(([time],i)=>{
  const phase=time*Math.PI*2/2.5;
  const deg=12.7-g*8.5*Math.cos(phase);
  const yaw=g*(3.85-10.65*Math.cos(2*phase));
  const a=deg*Math.PI/180,r=yaw*Math.PI/180;
  const dir=[Math.cos(a)*Math.cos(r),Math.sin(a),Math.cos(a)*Math.sin(r)];
  for(let j=0;j<3;j++)t['k'+(k+j)][i][1]=H[j]+.82425*dir[j];
  t['k'+(k+3)][i][1]=deg+52;
  t['k'+(k+4)][i][1]=-yaw;
 });
}
export default s;






