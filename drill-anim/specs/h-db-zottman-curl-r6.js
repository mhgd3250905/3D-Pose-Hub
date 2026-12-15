import source from './h-db-zottman-curl-lfx1.js';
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
s.id='h-db-zottman-curl-r6';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const at=(k,t)=>source.timeline.tracks[k][Math.round(t*30)%240][1];
// The upper arm stays fixed during both forearm turns. Rotate at the
// top before lowering, and return to palms forward only at the bottom.
for(const side of ['left','right']){
  const S=REST.shoulder(side),g=sg(side);
  const solve=t=>{
    const u=at('curl',t),sup=82-162*at('turn',t);
    const a=10*DEG,b=(28+101*u)*DEG;
    const down=[g*Math.sin(a),-Math.cos(a),0],front=[0,0,1];
    const F=mix(down,front,b),E=add(S,mul(mix(down,front,14*DEG),UA));
    const W=add(E,mul(F,FA));
    const palm=mix([-g*Math.cos(a),-Math.sin(a),0],mix(down,front,b+Math.PI/2),sup*DEG);
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),...grip(g,F,palm,9),elbowTwist:g*(-5-sup)};
  };
  for(const k of ['wrist','poleUp','finger','normal','elbowTwist'])pose.hands[side][k]=t=>solve(t)[k];
}
const {base,deltas,tracks}=build(8,pose,{curl:t=>at('curl',t),turn:t=>at('turn',t)});
tracks.effort=source.timeline.tracks.effort;
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
