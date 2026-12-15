import original from './h-suitcase-hold-lfx1.js';
const s=structuredClone(original);
s.id='h-suitcase-hold-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,REST,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,cross} from './_fb3h-body.mjs';

// Hold the dumbbell beside the thigh, parallel to the foot. Leave the
// shoulders level and a little flexion in each elbow.
const pose=s.pose.base;
pose.pelvis[1]+=s.timeline.tracks.kn1y[0][1];
for(const side of ['left','right']){
  const g=sg(side),a=(g<0?12:9)*DEG,S=REST.shoulder(side);
  const down=[g*Math.sin(a),-Math.cos(a),0],out=[g*Math.cos(a),Math.sin(a),0];
  const dir=d=>add(mul(down,Math.cos(d*DEG)),[0,0,Math.sin(d*DEG)]);
  const E=add(S,mul(dir(-4),UA)),W=add(E,mul(dir(5),FA));
  const x=mul(down,g),y=out,z=cross(x,y);
  const map=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
  pose.hands[side]={mode:'free',frame:'chest',relax:0,wrist:W,
    poleUp:sub(mul(E,3),add(S,W)),elbowTwist:-g*7,
    finger:map([g*.98253144,.05483374,.17783482]),
    normal:map([g*.06068526,-.99777448,-.02762938])};
}
const {base,deltas,tracks}=build(8,pose,{raise:()=>1});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.fps=30;
s.breath=0;
export default s;
