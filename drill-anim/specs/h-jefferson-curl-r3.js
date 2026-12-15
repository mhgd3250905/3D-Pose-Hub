import source from './h-jefferson-curl.js';
import {build,keys,REST,UA,FA,DEG,sg,TH,SH,rot} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot,bodyX} from './_fb3h-body.mjs';
import {reach} from './_fb4a-body.mjs';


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
const X=[1,0,0], duration=10, floor=.12;
// Reverse the same ordered sequence on ascent. The neck uncurls last.
const phase=(start,end)=>keys([[0,0],[start,0],[end,1],[duration-end,1],[duration-start,0]],duration);
const nod=phase(.5,1.65),upper=phase(1,3),lower=phase(1.6,3.7),fold=phase(2,4.5);
const hip=t=>105*fold(t),lumbar=t=>31*lower(t),thorax=t=>27*upper(t);
const lean=t=>hip(t)+lumbar(t)+thorax(t);
const hips={up:[0,1,0],front:[0,0,1],rot:[[X,hip]]};
function pelvis(t){
  const z=.01-.036*fold(t);
  const h=bodyX([0,0,z],{...hips,rot:[[X,hip(t)]]},[]).hip('left');
  return [0,floor+.084+Math.sqrt(reach(TH,SH,178)**2-(h[0]-.065)**2-h[2]**2)-h[1],z];
}

const pitch=a=>[0,-Math.cos(a*DEG),Math.sin(a*DEG)];
function hand(side){
  const g=sg(side);
  function arm(t){
    const a=20-19*upper(t)+12*fold(t)-14*Math.sin(Math.PI*fold(t));
    const U=mix(pitch(a),X,g*7*DEG),F=mix(pitch(a+8),X,-g*3*DEG);
    const local=v=>rot(v,X,-lean(t));
    const S=REST.shoulder(side),E=add(S,mul(local(U),UA)),W=add(E,mul(local(F),FA));
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),...grip(g,local(F),local(pitch(a-82)),7)};
  }
  const h={mode:'free',frame:'chest',relax:0,elbowTwist:g*33};
  for(const key of ['wrist','finger','normal','poleUp'])h[key]=t=>arm(t)[key];
  return h;
}
const {base,deltas,tracks}=build(duration,{pelvis,hips,chest:{body:[[X,lumbar]],waist:[[X,thorax]]},
  hands:{left:hand('left'),right:hand('right')},feet:source.pose.base.feet},{curl:upper});
const head=Array.from({length:300},(_,i)=>[20*nod(i/30),0,0]);
export default {...source,id:'h-jefferson-curl-r3',revisionOf:source.id,breath:0,alignBendPlanes:true,
  v5:{...source.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'},v5r2:{head,fps:30},
  props:[{...source.props[0],size:[.32,.32,floor],at:[0,floor,.045]},...source.props.slice(1)],
  timeline:{duration,tracks},pose:{base,deltas}};
