import source from './h-kb-swing-lfx1.js';
import {build,REST,UA,FA,DEG,sg,TH,SH,rot} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot,bodyX} from './_fb3h-body.mjs';

const mix=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const frame=(a,n)=>{
  a=nrm(a);
  const b=nrm(sub(n,mul(a,dot(n,a))));
  return [a,b,cross(a,b)];
};

// The handle in the fixed fist is oblique to the hand bone. Align its
// shaft and palm together instead of using the hand's local Z as the bar.
function grip(g,F,palm,tilt){
  const from=frame([g*.33021816,.01961983,.94370071],[0,-1,0]);
  const shaft=nrm(cross(palm,mul(F,g)));
  const to=frame(mix(shaft,F,tilt*DEG),palm);
  const map=v=>[0,1,2].map(i=>to.reduce((n,c,k)=>n+c[i]*dot(from[k],v),0));
  return {finger:map([g*.98253144,.05483374,.17783482]),
    normal:map([g*.06068526,-.99777448,-.02762938])};
}

import {reach} from './_fb4a-body.mjs';

const down=[0,-1,0],forward=[0,0,1],X=[1,0,0];
const pitch=a=>mix(down,forward,a*DEG);

// The heel stays down on the working leg. Solve hip height from its
// knee angle, allowing for hip rotation as the hips move back.
const s=structuredClone(source),pose=s.pose.base;
const {duration,tracks:original}=s.timeline;
const swing=t=>original.swing[Math.round(t*30)%original.swing.length][1];
const lean=q=>62-60*q-10*Math.sin(Math.PI*q);
pose.hips.rot=[[X,t=>lean(swing(t))]];
pose.pelvis=t=>{
  const q=swing(t),pz=-.225+.22*q+.03*Math.sin(Math.PI*q);
  const hip=bodyX([0,0,pz],{...pose.hips,rot:[[X,lean(q)]]},[]).hip('left');
  const r=reach(TH,SH,142+31*q+4*Math.sin(Math.PI*q));
  return [0,.084+Math.sqrt(r*r-(hip[0]-.27)**2-hip[2]**2)-hip[1],pz];
};
for(const side of ['left','right']){
  const g=sg(side),work=g<0;
  pose.feet[side].at[0]=g*.27;
  const arm=t=>{
    const q=swing(t),L=lean(q);
    const S=REST.shoulder(side),toChest=v=>rot(v,X,-L);
    const a=work?-26+112*q:-8+12*q;
    const inward=work?18-11*q:16;
    const upper=mix(pitch(a),X,(inward+(work?-2:2))*DEG);
    const F=mix(pitch(a+(work?8:15)),X,(inward+(work?2:-2))*DEG);
    const palm=work?pitch(a+8-90):[-Math.cos(14*DEG),-Math.sin(14*DEG),0];
    const E=add(S,mul(toChest(upper),UA)),W=add(E,mul(toChest(F),FA));
    const poleUp=sub(mul(E,3),add(S,W));
    return {wrist:W,poleUp,...grip(g,toChest(F),toChest(palm),work?12:7),elbowTwist:work?-58:-20};
  };
  const h=pose.hands[side]={mode:'free',frame:'chest',relax:0};
  for(const key of ['wrist','finger','normal','poleUp','elbowTwist'])h[key]=t=>arm(t)[key];
}
const {base,deltas,tracks}=build(duration,pose,{swing});
export default {...s,id:'h-kb-swing-r8',revisionOf:source.id,pose:{base,deltas},timeline:{duration,tracks},
  alignBendPlanes:true,breath:0,fps:30};
