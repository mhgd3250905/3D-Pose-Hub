// Preserve the animated V5 fingers, calibrated to the knuckle line.
// Raise the extended fingertips slightly relative to the palm by
// extending the MCPs, then bring the palm back down toward the mat.
import old from './h-quadruped-palm-lift.js';
const spec = structuredClone(old);
spec.id='h-quadruped-palm-lift-r2';
spec.revisionOf=old.id;
const t=spec.timeline.tracks;
for(const [i,[,u]] of t.lift.entries()){
  const w=Math.sin(Math.PI*u)**2;
  const center=Math.exp(-((u-.64)**2)/.016);
  const offset=.00036-.00024*u-.00135*w-.00165*center;
  for(const [side,key] of [['left','k1'],['right','k10']]){
    t[key][i][1]+=offset;
    const hand=spec.v5r2.hands[side][i];
    for(const j of [0,4,8,12])hand[j]-=1.4*w+1.6*center;
  }
}
export default spec;
