import original from './h-bent-knee-backward-walk.js';
const s=structuredClone(original);
s.id='h-bent-knee-backward-walk-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Rotate about the forefoot during the heel drop. The uncorrected floor
// target fixes the ankle and makes the toe slide forward with the heel.
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=side==='left'?-37.65:37.65;
 const channel=test=>Object.keys(s.pose.deltas).find(k=>test(s.pose.deltas[k].feet?.[side]));
 const track=test=>s.timeline.tracks[channel(test)];
 const pitch=track(x=>x?.pitch),height=track(x=>x?.lift);
 const x=track(v=>v?.at?.[0]===1),z=track(v=>v?.at?.[1]===1);
 const h=s.pose.base.feet[side].heading*Math.PI/180;
 for(const [i,[,deg]] of pitch.entries()){
  const a=deg*Math.PI/180;
  const dz=.182*(1-Math.cos(a))+.084*Math.sin(a);
  x[i][1]+=dz*Math.sin(h);
  z[i][1]+=dz*Math.cos(h);
  height[i][1]+=.0008;
 }
}
export default s;
