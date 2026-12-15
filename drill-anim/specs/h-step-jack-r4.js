// Low impact step jack. Use the existing arm sweep and four-second
// right / left halves. Put the weight over the planted leg before each step.
import old from './h-step-jack-r3-kn1.js';
import {build,keys,sg,DEG} from './_home-armfix-r1.mjs';
import {add,sub,nrm,cross,rotV,bodyX} from './_fb4a-body.mjs';
const {duration,tracks:t}=old.timeline;
const X=[1,0,0],Y=[0,1,0];
const tilt=old.pose.base.hips;
const sample=i=>{
  const side=i<120?'right':'left',f=i%120,g=sg(side);
  const x=keys([[0,0],[4,0],[18,-.052],[25,-.052],[54,.135],[63,.135],[90,-.052],[99,-.052],[114,0]],120)(f);
  const y=keys([[0,.951],[25,.951],[40,.9445],[48,.938],[54,.942],[63,.942],[69,.937],[75,.944],[94,.951]],120)(f);
  const pelvis=[g*x,y,.012],rig=bodyX(pelvis,tilt);
  const rise=keys([[0,0],[18,0],[30,.044],[42,0],[75,0],[87,.044],[99,0]],120)(f);
  const pitch=keys([[0,0],[13,0],[18,10],[29,6],[42,11],[48,0],[69,0],[75,10],[87,6],[99,11],[105,0]],120)(f);
  const feet={};
  for(const s of ['left','right']){
    const a=s===side?pitch:0,b=a*DEG,sign=sg(s);
    const d=.1457756*(1-Math.cos(b))+.0640207653*Math.sin(b);
    const h=.02056+.0640207653*Math.cos(b)+.1457756*Math.sin(b)+(s===side?rise:0);
    const w=.085+.27*t[s==='left'?'uL':'uR'][i][1];
    const ankle=add([sign*w,h,0],rotV([0,0,d],Y,sign*4));
    const hip=rig.hip(s),lateral=rotV(X,Y,sign*4);
    const pole=add(hip,nrm(cross(sub(ankle,hip),lateral)));
    feet[s]={ankle,pole,a,hinge:-a};
  }
  return {pelvis,feet};
};
const frames=Array.from({length:duration*30},(_,i)=>sample(i));
const at=s=>frames[Math.round(s*30)%frames.length];
const feet={};
for(const s of ['left','right']){
  const leg=key=>time=>at(time).feet[s][key];
  feet[s]={mode:'free',frame:'world',ankle:leg('ankle'),rot:[[X,leg('a')],[Y,sg(s)*4]],pole:leg('pole')};
}
const p=build(duration,{...old.pose.base,pelvis:time=>at(time).pelvis,feet},{
  out:t.out,uL:t.uL,uR:t.uR,
  hingeL:time=>at(time).feet.left.hinge,hingeR:time=>at(time).feet.right.hinge,
});
for(const [key,delta] of Object.entries(old.pose.deltas)){
  if(!delta.hands)continue;
  p.deltas['arm_'+key]=delta;p.tracks['arm_'+key]=t[key];
}
export default {...old,id:'h-step-jack-r4',revisionOf:old.id,alignBendPlanes:true,breath:0,
  pose:{base:p.base,deltas:p.deltas},timeline:{duration,tracks:p.tracks},
  v6:{forefoot:{left:'hingeL',right:'hingeR'}},reviewed:false,releaseEligible:false};
