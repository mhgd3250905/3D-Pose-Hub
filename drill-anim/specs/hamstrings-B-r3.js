import original from './hamstrings-B-r2.js';
const s=structuredClone(original);
s.id='hamstrings-B-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
import {rot,sub,add,REST,build,keys} from './_home-armfix-r1.mjs';
const out=keys(s.timeline.tracks.out,8);
for(const [side,g] of [['right',1],['left',-1]]){
 b.hands[side]={mode:'free',frame:'world',wrist:[-.03,.03,g*.286],
 finger:[.99,0,g*.06],normal:[0,-1,0],pole:[-.22,.041,g*.39]};
 b.feet[side]={mode:'floor',heading:90,floor:.008,at:t=>[.249+.532*out(t),g*.105],
  pitch:t=>-10-45*out(t),pole:[.32,.73,g*.104]};
}
// Pin shoulder and head support while the lower back follows the bridge.
const z=[0,0,1],flat=([x,y,z])=>[-y,z,-x];
const lower=flat(sub(REST.waist,REST.pelvis)),upper=flat(sub(REST.shoulderCenter,REST.waist));
const tilt=t=>54-33*out(t),upperTilt=4;
const shoulder=[-.47,.099,0];
b.pelvis=t=>sub(shoulder,add(rot(lower,z,tilt(t)),rot(upper,z,upperTilt)));
b.chest={body:[[z,t=>tilt(t)-(43-27*out(t))]],waist:[[z,t=>upperTilt-tilt(t)]]};
b.hips.rot=[[z,t=>43-27*out(t)]];
b.constraints=[];b.solve={vars:[]};
const m=build(8,b,{out});
s.pose={base:m.base,deltas:m.deltas};
s.timeline.tracks=m.tracks;
s.props[0].size[1]=.82;
export default s;
