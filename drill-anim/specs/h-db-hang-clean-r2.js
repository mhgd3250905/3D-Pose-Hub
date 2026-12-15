// Keep the original two grips, hang and rack. Guide the elbows around
// the handles as the weights rise, without a forward swing at turnover.
import {alignSquat} from './_db-squat-axis-r1.mjs';
import original,{arm,CAL} from './h-db-hang-clean.js';
import {build,UA,FA,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,dot,cross,bodyX,ez} from './_fb3h-body.mjs';

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const {duration}=original.timeline;
const frame=t=>Math.round(t*30)%120;
const ease=(i,a,b)=>ez((i-a)/(b-a));
const hinge=i=>ease(i,6,26)-ease(i,30,43);
const catchDip=i=>ease(i,51,63)-ease(i,66,78);
const centre=i=>add(CAL.STAND.P,add(mul(sub(CAL.HANG.P,CAL.STAND.P),hinge(i)),mul(sub(CAL.DIP.P,CAL.STAND.P),catchDip(i))));
const pitch=i=>CAL.HANG.lean*hinge(i)+CAL.DIP.lean*catchDip(i);
const hips=a=>({up:Y,front:Z,rot:[[X,a]]});
const saved=t=>{const {a,F,n}=arm(t,'left');return [a,F,n]};
const down=saved(0),hang=saved(1.1),rack=saved(1.8);
const poses=[
  [0,...down],[6,...down],[26,...hang],[30,...hang],
  [39,[-.015,-1,.245],[-.05,-1,.39],[0,0,-1]],
  [44,[.49,-.79,.36],[-.26,-.92,.35],[0,0,-1]],
  [48,[.86,-.22,.46],[-.51,-.80,.29],[0,0,-1]],
  [52,[.84,-.26,.46],[-.79,-.13,.42],[-.42,-.67,-.56]],
  [56,[.62,-.55,.57],[-.50,.68,.54],[-.81,-.46,.11]],
  [60,[.23,-.77,.61],[-.15,.95,.30],[-.99,-.19,.04]],
  [63,...rack],[80,...rack],
  [96,[.075,-.975,.21],[.045,-.15,1],[-.5,-1,-.2]],
  [114,...down],[120,...down],
];
// Smooth cubic segments, zero velocity during pauses.
function directions(i) {
  const j=poses.findIndex(p=>p[0]>i);
  const [l,a,b,r]=[Math.max(0,j-2),j-1,j,Math.min(poses.length-1,j+1)].map(k=>poses[k]);
  const d=b[0]-a[0],u=(i-a[0])/d;
  return [1,2,3].map(k=>{
    const v=sub(b[k],a[k]);
    const m=l[k]===a[k]||a[k]===b[k]? [0,0,0]:mul(sub(b[k],l[k]),d/(b[0]-l[0]));
    const n=r[k]===b[k]||a[k]===b[k]? [0,0,0]:mul(sub(r[k],a[k]),d/(r[0]-a[0]));
    return nrm(add(a[k],add(mul(v,u*u*(3-2*u)),add(mul(m,u*(1-u)**2),mul(n,u*u*(u-1))))));
  });
}
// Roll the forearm progressively, sharing the turn with the wrist.
const twists=[[0,23],[6,23],[26,5],[30,5],[39,24],[44,37],[48,47],[50,30],[52,-13],[54,-69],[56,-106],[60,-148],[63,-152],[78,-151],[80,-151],[88,-96],[96,-47],[105,5],[114,23],[120,23]];
function turn(i){
  const k=twists.findIndex(t=>t[0]>i), [a,x]=twists[k-1], [b,y]=twists[k];
  return x+(y-x)*(i-a)/(b-a);
}
function target(i,s){
  const sign=sg(s);
  const [a,F,v]=directions(i).map(([x,y,z])=>[x*sign,y,z]);
  const S=bodyX(centre(i),hips(pitch(i))).shoulder(s);
  const E=add(S,mul(a,UA)),W=add(E,mul(F,FA));
  const u=nrm(sub(W,S)),pole=add(E,mul(nrm(sub(a,mul(u,dot(u,a)))),.3));
  const normal=mul(nrm(sub(v,mul(F,dot(v,F)))),-1);
  const tangent=cross(F,normal);
  const axis=(x,y,z)=>add(add(mul(F,x),mul(normal,y)),mul(tangent,z*sign));
  return {W,pole,finger:axis(.98253144,.05483374,.17783482),normal:axis(.06068526,-.99777448,-.02762938)};
}
function hand(s){
  const A=Array.from({length:120},(_,i)=>target(i,s));
  return {mode:'free',frame:'world',relax:0,wrist:t=>A[frame(t)].W,pole:t=>A[frame(t)].pole,
    finger:t=>A[frame(t)].finger,normal:t=>A[frame(t)].normal,elbowTwist:t=>sg(s)*turn(frame(t))};
}
const g=build(duration,{pelvis:t=>centre(frame(t)),hips:hips(t=>pitch(frame(t))),
  hands:{left:hand('left'),right:hand('right')},feet:structuredClone(original.pose.base.feet),
  constraints:[],solve:{vars:[],reg:{}}},{drive:t=>ease(frame(t),30,48)-ease(frame(t),80,114)});
const spec={...original,id:'h-db-hang-clean-r2',revisionOf:original.id,alignBendPlanes:false,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  keyFrames:[.2,.95,1.6,2.6],stillAt:2.6,
  reviewed:false,userAccepted:false,releaseEligible:false};
alignSquat(spec,{lean:t=>pitch(frame(t)),pel:t=>centre(frame(t))},1);
export default spec;
