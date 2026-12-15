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
// knee angle, including the pelvis rotation, rather than squatting.
function hingePose(pose,u,split){
  const [x,z]=pose.feet.left.at;
  const lean=q=>split?7+71*q:4+73*q;
  pose.hips.rot=[[X,t=>lean(u(t))]];
  pose.pelvis=t=>{
    const q=u(t),pz=split?-.016-.18*q:-.003-.204*q;
    const hip=bodyX([0,0,pz],{...pose.hips,rot:[[X,lean(q)]]},[]).hip('left');
    const r=reach(TH,SH,split?162-10*q:171-21*q);
    return [0,.084+Math.sqrt(r*r-(hip[0]-x)**2-(hip[2]-z)**2)-hip[1],pz];
  };
  return lean;
}

export function pairMotion(source,id,action){
  const s=structuredClone(source),pose=s.pose.base;
  const {duration,tracks:keys}=s.timeline;
  if(!['split','hinge','fly','shrug','reverse'].includes(action))throw Error(action);
  const split=action==='split',hinge=split||action==='hinge';
  const fly=action==='fly',shrug=action==='shrug';
  const track=hinge?'hinge':fly?'fly':shrug?'work':'curl';
  const u=t=>keys[track][Math.round(30*t)%keys[track].length][1];
  const lean=hinge?hingePose(pose,u,split):()=>fly?55:0;
  if(!hinge&&keys.kn1y){
    const y=keys.kn1y[0][1];
    if(keys.kn1y.some(([,v])=>v!==y))throw Error('Expected a constant height');
    pose.pelvis[1]+=y;
  }
  const shift=q=>shrug?[0,.05*q,0]:fly?[0,0,-.018*q]:[0,0,0];
  if(shrug||fly){
    pose.shoulders={shift:t=>shift(u(t))};
    s.v5.scapulaShift=true;
  }
  for(const side of ['left','right']){
    const g=sg(side);
    const arm=t=>{
      const q=u(t),L=lean(q);
      const S=add(REST.shoulder(side),shift(q)),toChest=v=>rot(v,X,-L);
      let upper,F,palm,roll,tilt;
      if(hinge||action==='reverse'){
        // Ease the weights back toward the shin while passing the knee.
        const a=hinge?(split?19-25*q:16-27*q)-(split?2:8)*Math.sin(Math.PI*q):18;
        const b=hinge?8:12+94*q;
        upper=mix(pitch(a),X,g*7*DEG);
        F=mix(pitch(a+b),X,-g*3*DEG);
        palm=pitch(a+b-90);
        roll=hinge?33:45+33*q+13*Math.sin(Math.PI*q);tilt=7;
      }else if(fly){
        const a=(4+85*q)*DEG;
        const spread=mix(down,[g,0,0],a);
        upper=mix(spread,forward,-7*DEG);
        F=mix(spread,forward,8*DEG);
        palm=mix([-g,0,0],down,a);
        roll=-5;tilt=9;
      }else{
        upper=mix(pitch(-2),X,g*10*DEG);
        F=mix(pitch(6),X,g*10*DEG);
        palm=[-g*Math.cos(10*DEG),-Math.sin(10*DEG),0];
        roll=-5;tilt=8;
      }
      const E=add(S,mul(toChest(upper),UA)),W=add(E,mul(toChest(F),FA));
      const poleUp=sub(mul(E,3),add(S,W));
      return {wrist:W,poleUp,...grip(g,toChest(F),toChest(palm),tilt),elbowTwist:g*roll};
    };
    const h=pose.hands[side]={mode:'free',frame:'chest',relax:0};
    for(const key of ['wrist','finger','normal','poleUp','elbowTwist'])h[key]=t=>arm(t)[key];
  }
  const {base,deltas,tracks}=build(duration,pose,{[track]:u});
  if(keys.effort)tracks.effort=keys.effort;
  return {...s,id,revisionOf:source.id,pose:{base,deltas},timeline:{duration,tracks},
    alignBendPlanes:true,breath:0,fps:30};
}
