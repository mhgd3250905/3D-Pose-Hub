// Refine the changing angle at the finger roots during the middle
// third of each rise and descent. Keep the two held poses intact.
import old from './h-quadruped-palm-lift-r2.js';
const spec=structuredClone(old);
spec.id='h-quadruped-palm-lift-r3';
spec.revisionOf=old.id;
const t=spec.timeline.tracks;
for(const [i,[,u]] of t.lift.entries()){
  const middle = Math.exp(-((u-.7)**2)/.035)*Math.sin(Math.PI*u);
  for(const [side,key] of [['left','k1'],['right','k10']]){
    t[key][i][1]-=.00172*middle;
    const hand=spec.v5r2.hands[side][i];
    for(const j of [0,4,8,12])hand[j]-=1.77*middle;
    hand[16]-=2*middle;
  }
}
export default spec;
