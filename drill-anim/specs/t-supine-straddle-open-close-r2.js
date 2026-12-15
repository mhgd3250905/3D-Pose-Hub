import original from './t-supine-straddle-open-close.js';
const s=structuredClone(original);
s.id='t-supine-straddle-open-close-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;

s.solveShoulders=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:"chest",scapulaShift:true,headFlexDeg:-7};
p.shoulders={shift:[0,0,.013]};
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[.056,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-7.1*g};
p.pelvis[1]=.113;
p.hips.rot=[[[0,0,1],17.8]];

p.pelvis[0]=0;
p.chest.body=[[[0,0,1],-14.95]];
p.chest.waist=[[[0,0,1],-2.6]];
import {bodyX,TH,SH} from './_fb3h-body.mjs';
const body=bodyX(p.pelvis,p.hips);


delete p.solve;
delete p.constraints;
for(const [side,g,k] of [['left',-1,0],['right',1,7]]){
 const H=body.hip(side),f=p.feet[side];
 delete f.poleLow;
 f.frame='world';f.pole=[H[0]-.45,H[1],H[2]];
 f.rot=[[[0,1,0],90],[[0,0,1],147],[[1,0,0],0]];
 s.pose.deltas['k'+(k+3)]={feet:{[side]:{rot:[{},{},[{},1]]}}};
 for(let j=4;j<7;j++){delete t['k'+(k+j)];delete s.pose.deltas['k'+(k+j)];}
 t.open.forEach(([,u],i)=>{
  const deg=g*(-1+41*u),a=deg*Math.PI/180;
  const v=[H[0],H[1]+.8255*Math.cos(a),H[2]+.8255*Math.sin(a),deg];
  v.forEach((x,j)=>t['k'+(k+j)][i][1]=x);
 });
}
export default s;

