import original from './h-supine-toe-tap.js';
const s=structuredClone(original);
s.id='h-supine-toe-tap-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;

s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true,headFlexDeg:-7};
p.shoulders={shift:[0,0,.013]};
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[.056,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-7.1*g};
p.pelvis[1]=.113;
p.hips.rot[0][1]=17.8;

p.pelvis[0]=0;
p.chest.body=[[[0,0,1],-14.95]];
p.chest.waist=[[[0,0,1],-2.6]];
import {bodyX,TH,SH} from './_fb3h-body.mjs';
const body=bodyX(p.pelvis,p.hips);
for(const [side,k] of [['left',0],['right',7]]){
 const H=body.hip(side),f=p.feet[side];
 f.rot[1][0]=[0,0,1];
 t.tap.forEach((_,i)=>{
  const u=(-6-t['k'+(k+3)][i][1])/14;
  const a=46.09*u*Math.PI/180;
  const v=[H[0]+TH*Math.sin(a)+SH*Math.cos(a),H[1]+TH*Math.cos(a)-SH*Math.sin(a),H[2],40-46.09*u,H[0]+.59*Math.sin(a),H[1]+.59*Math.cos(a),H[2]];
  v.forEach((x,j)=>t['k'+(k+j)][i][1]=x);
 });
}
export default s;



