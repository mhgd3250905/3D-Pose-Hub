// Keep the 11 s raise, two holds and the slower eccentric returns.
// Both arms move in a continuous sagittal arc while the palms face in.
import original from './h-overhead-reach-calf-raise.js';
import {build,keys,sg,DEG} from './_home-armfix-r1.mjs';
import {REST,TH,SH,UA,FA,reach,add,sub,mul,nrm,midJoint} from './_fb4a-body.mjs';

const {duration,tracks:{up}}=original.timeline;
const arms=keys([[0,0],[.3,0],[1.5,1],[9.6,1],[10.8,0]],duration);
const rise=t=>up[Math.round(t*30)%up.length][1];
const pitch=t=>30*rise(t);
const d=reach(TH,SH,175),dx=.11-REST.hip('left')[0];
function ankle(t) {
  const p=pitch(t)*DEG;
  return [.02056+.0640207653*Math.cos(p)+.1457756*Math.sin(p),
    .1457756*(1-Math.cos(p))+.0640207653*Math.sin(p)];
}
function pelvis(t) {
  const [y,z]=ankle(t), hipZ=.019+.121*rise(t);
  return [0,y+Math.sqrt(d*d-dx*dx-(hipZ-z)**2)+.04759,hipZ+.004532];
}
function foot(s) {
  const x=sg(s)*.11;
  return {mode:'free',frame:'world',ankle:t=>[x,...ankle(t)],rot:[[[1,0,0],pitch]],
    pole:t=>[x,.48,ankle(t)[1]+1]};
}
function hand(s) {
  const g=sg(s),sh=REST.shoulder(s);
  function arm(t) {
    const u=arms(t),p=(10+162*u)*DEG,lat=(14-6*u)*DEG;
    const dir=[g*Math.sin(lat),-Math.cos(p)*Math.cos(lat),Math.sin(p)*Math.cos(lat)];
    const W=add(sh,mul(dir,reach(UA,FA,174)));
    const pole=add(sh,[0,-Math.sin(p),-Math.cos(p)]);
    const finger=nrm(sub(W,midJoint(sh,W,UA,FA,pole)));
    return {W,pole,finger};
  }
  return {mode:'free',frame:'chest',wrist:t=>arm(t).W,poleUp:t=>arm(t).pole,
    finger:t=>arm(t).finger,normal:[-g,0,0]};
}
const p=build(duration,{pelvis,hips:{up:[0,1,0],front:[0,0,1]},chest:{waist:[]},
  hands:{left:hand('left'),right:hand('right')},feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}}},{up,hinge:t=>-pitch(t)});
export default {...original,id:'h-overhead-reach-calf-raise-r2',revisionOf:original.id,
  alignBendPlanes:true,breath:0,timeline:{duration,tracks:p.tracks},
  pose:{base:p.base,deltas:p.deltas},v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false,releaseEligible:false};
