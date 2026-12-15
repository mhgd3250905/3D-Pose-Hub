// Keep the two-handed cup rigid. Extend the arc toward the mat, sharing
// the rotation through the arm instead of winding up at the wrist.
import source, {arm, phiOf, CAL} from './h-db-pullover-crunch.js';
import {build, sg, add, sub} from '../lib/home-anim.mjs';
import {rotV} from './_fb4a-body.mjs';
const {duration,tracks:{pull,crunch}}=source.timeline;
const arc=t=>Math.max(0,(phiOf(t)-CAL.PHI_UP)/(CAL.PHI_OVER-CAL.PHI_UP));
function hand(s){
  const rotate=(v,t)=>rotV(v,[1,0,0],-14*arc(t));
  const point=(k,t)=>{const a=arm(s,t);return add(a.S,rotate(sub(a[k],a.S),t))};
  return {mode:'free', frame:'chest', relax:0,
    wrist:t=>point('W',t),poleUp:t=>point('poleUp',t),
    finger:t=>rotate(arm(s,t).finger,t),normal:t=>rotate(arm(s,t).normal,t),
    upperArmTwist:t=>-sg(s)*(28+72*arc(t)),elbowTwist:t=>-sg(s)*(62+86*arc(t))};
}
const curl=t=>(CAL.PHI_UP-phiOf(t))/(CAL.PHI_UP-CAL.PHI_CURL);
const P=build(duration,{...source.pose.base,
  pelvis:t=>[0,.1115+.0255*Math.max(0,curl(t)),0],
  chest:{waist:[[[0,0,1],t=>4.6-(CAL.CURL1+4.6)*Math.max(0,curl(t))]]},
  hands:{left:hand('left'),right:hand('right')}
},{pull,crunch});
export default {...source,id:'h-db-pullover-crunch-r2',revisionOf:source.id,
  timeline:{duration,tracks:P.tracks},pose:{base:P.base,deltas:P.deltas}};
