import source from './h-db-suitcase-deadlift.js';
import {build,REST,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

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


const s=structuredClone(source),pose=s.pose.base;
s.id='h-db-suitcase-deadlift-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const lift=t=>source.timeline.tracks.lift[Math.round(t*30)%240][1];
const lean=t=>3+63*lift(t);
pose.hips.rot[0][1]=lean;
pose.pelvis=t=>[0,.95,.01-.255*lift(t)];
for(const c of pose.constraints)c.angle=t=>176-113.12*lift(t);
// Define the arms in world space so the loaded side hangs beside the
// shin as the torso folds. Leave the free hand relaxed.
for(const side of ['left','right']){
  const g=sg(side),S=REST.shoulder(side);
  const solve=t=>{
    const a=(g<0?12:12+9*lift(t))*DEG,b=lean(t)*DEG;
    const local=([x,y,z])=>[x,y*Math.cos(b)+z*Math.sin(b),z*Math.cos(b)-y*Math.sin(b)];
    const down=[g*Math.sin(a),-Math.cos(a),0],palm=[-g*Math.cos(a),-Math.sin(a),0];
    const A=mix(down,[0,0,1],(g<0?2:-3)*DEG),F=mix(down,[0,0,1],(g<0?8:9)*DEG);
    const E=add(S,mul(local(A),UA)),W=add(E,mul(local(F),FA));
    const hand=g<0?grip(g,F,palm,8):{finger:F,normal:palm};
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),finger:local(hand.finger),normal:local(hand.normal)};
  };
  const h=pose.hands[side];
  h.elbowTwist=-5*g;
  for(const key of ['wrist','poleUp','finger','normal'])h[key]=t=>solve(t)[key];
}
const {base,deltas,tracks}=build(8,pose,{lift});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
