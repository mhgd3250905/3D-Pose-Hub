import source from './h-bilateral-farmer-hold-native-lfx2.js';
import {nrm,sub,mul,dot,cross} from './_fb3h-body.mjs';

// Use the actual fixed grip's handle axis. Keep the plates parallel to
// the thighs and the palms inward, leaving room under both shoulders.
const s=structuredClone(source);
s.id='h-bilateral-farmer-hold-native-r3';
s.revisionOf=source.id;
const frame=(a,n)=>{
  a=nrm(a);
  const b=nrm(sub(n,mul(a,dot(n,a))));
  return [a,b,cross(a,b)];
};
for(const [side,g] of [['left',1],['right',-1]]){
  const src=frame([g*.33021816,.01961983,.94370071],[0,-1,0]);
  const dst=frame([0,0,1],[-g,0,0]);
  const apply=v=>[0,1,2].map(i=>dst.reduce((n,c,k)=>n+c[i]*dot(src[k],v),0));
  Object.assign(s.pose.base.hands[side],{
    wrist:[g*.267,.8878,.047],pole:[g*.295,1.07,-.51],
    finger:apply([g*.98253144,.05483374,.17783482]),
    normal:apply([g*.06068526,-.99777448,-.02762938]),elbowTwist:-g*8,upperArmTwist:g*8
  });
}
s.pose.deltas={};
s.timeline.tracks={};
export default s;
