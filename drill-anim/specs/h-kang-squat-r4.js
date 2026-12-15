// Keep the original two-stage hip hinge. Use world-space targets so
// the shoulder-height reach does not drop with the torso.
import source,{probe} from './h-kang-squat.js';
import {build,sg,DEG} from './_home-armfix-r1.mjs';
import {REST,TH,SH,UA,FA,add,sub,mul,cross,nrm,dot,rotV,reach,bodyX} from './_fb4a-body.mjs';

const {duration,tracks:{drive}}=source.timeline;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const width=.16,yaw=22;
const lateral=rotV(X,Y,yaw),forward=rotV(Z,Y,yaw);
const ankle=[width,.08417,.06],hipX=REST.hip('left')[0];
const delta=[width-hipX,0,.24];
// Let the thighs pass just outside the trunk. At the bottom the knee
// projects onto the foot centreline, with the thigh close to horizontal.
const slope=2*DEG;
const travel=Math.sqrt((TH*Math.cos(slope))**2-dot(delta,lateral)**2)-dot(delta,forward);
const rise=Math.sqrt(SH**2-travel**2);
const low=add(ankle,add(mul(forward,travel),mul(Y,rise)));
const height=rise+TH*Math.sin(slope);
const bottom=Math.acos((TH**2+SH**2-height**2-dot(delta,delta))/(2*TH*SH))/DEG;
const lean=t=>{
  const u=Math.max(0,(probe.sOf(t)-.07)/.93);
  return 76*probe.hOf(t)-44*u*(2-u);
};
const hips={up:Y,front:Z,rot:[[X,lean]]};
function hip(t) {
  const h=probe.hOf(t),s=probe.sOf(t);
  const length=reach(TH,SH,174-18*h+(bottom-156)*s);
  const z=.005-.255*h+.07*s;
  return [hipX,ankle[1]+Math.sqrt(length**2-delta[0]**2-(z-ankle[2])**2),z];
}
const pelvis=t=>sub(hip(t),rotV(sub(REST.hip('left'),REST.pelvis),X,lean(t)));
const body=t=>bodyX(pelvis(t),{...hips,rot:[[X,lean(t)]]});
function foot(s) {
  const g=sg(s);
  return {mode:'free',frame:'world',ankle:[g*width,...ankle.slice(1)],rot:[[Y,g*yaw]],pole:t=>{
    const a=hip(t),v=sub(ankle,a),axis=nrm(v),k=probe.sOf(t);
    const center=add(a,mul(v,(1+(TH**2-SH**2)/dot(v,v))/2));
    const steer=k*(2-k);
    const [x,y,z]=add(a,add(mul(nrm(cross(axis,lateral)),1-steer),mul(nrm(sub(low,center)),steer)));
    return [g*x,y,z];
  }};
}
function hand(s) {
  const g=sg(s),finger=nrm([g*.07,0,1]);
  return {mode:'free',frame:'world',relax:0,finger,normal:[0,-1,0],
    wrist:t=>add(body(t).shoulder(s),mul(finger,reach(UA,FA,176))),
    pole:t=>add(body(t).shoulder(s),[g*.36,-.12,-.05])};
}
const motion=build(duration,{pelvis,hips,chest:{waist:[]},
  hands:{left:hand('left'),right:hand('right')},
  feet:{left:foot('left'),right:foot('right')},constraints:[],solve:{vars:[],reg:{}}
},{drive});
export default {...source,id:'h-kang-squat-r4',revisionOf:'h-kang-squat-r3',
  alignBendPlanes:true,breath:0,timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},reviewed:false,releaseEligible:false};
