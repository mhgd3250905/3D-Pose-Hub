// Keep a soft, constant elbow after unlocking. Match the original two
// bottom poses, hand grips and tempo. Allow clearance between the bells.
import source, { probe } from './h-db-floor-fly-to-press.js';
import { build, REST, UA, FA, sg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';
import { rotV } from './_fb4a-body.mjs';

const top = nrm([-.12,-.04,1]);
const topF = rotV(top, cross(top,[-1,0,0]), 4);
const perp = (a,b) => nrm(sub(a,mul(b,dot(a,b))));
const K0 = {a:top,F:topF,n:perp([-1,0,0],topF)};
const poses = [K0, probe.K1, probe.K2, K0];

function planeRoll(from, to, axis, normal) {
  const x=sub(axis, mul(add(from,to),dot(to,axis)/(1+dot(from,to))));
  return Math.atan2(dot(cross(x,normal),to),dot(x,normal))/DEG;
}
function hand(s) {
  const g=sg(s), mir=([x,y,z])=>[g*x,y,z];
  const upper=nrm(mir([.2552723,-.018396,-.0208296]));
  const fore=nrm(mir([.2271507,-.0123048,.0160117]));
  const rest=nrm(cross(upper,fore));
  const pose=t=>{
    const p=probe.stOf(t), i=Math.min(2,Math.floor(p)), w=p-i;
    const interp=k=>mir(slerpV(poses[i][k],poses[i+1][k],w));
    let a=interp('a'), F=interp('F');
    const axis=nrm(cross(a,F));
    if(i===0) {
      // Split the correction around the reach ray so the weights do
      // not first move inward when the elbow unlocks.
      const extra=4+21*ez(w/.22)-Math.acos(dot(a,F))/DEG;
      a=rotV(a,axis,-extra*FA/(UA+FA));
      F=rotV(F,axis,extra*UA/(UA+FA));
    }
    const n=perp(interp('n'),F), x=mul(F,g), y=mul(n,-1), z=cross(x,y);
    const R=([u,v,w])=>add(add(mul(x,u),mul(y,v)),mul(z,w));
    const E=add(REST.shoulder(s),mul(a,UA));
    return {
      wrist:add(E,mul(F,FA)), poleUp:add(E,mul(nrm(sub(a,F)),.3)),
      finger:R(mir([.98253144,.05483374,.17783482])),
      normal:R(mir([.06068526,-.99777448,-.02762938])),
      upperArmTwist:planeRoll(upper,a,rest,axis), elbowTwist:planeRoll(fore,F,rest,axis)-g*14*Math.min(1,Math.abs(p-2)),
    };
  };
  return {mode:'free',frame:'chest',relax:0,...Object.fromEntries(
    Object.keys(pose(0)).map(k=>[k,t=>pose(t)[k]]))};
}
const duration=source.timeline.duration;
const P=build(duration,{...source.pose.base,hands:{left:hand('left'),right:hand('right')}},{load:probe.loadOf});
export default {...source,id:'h-db-floor-fly-to-press-r2',revisionOf:source.id,
  timeline:{duration,tracks:P.tracks},pose:{base:P.base,deltas:P.deltas}};
