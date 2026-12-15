// Smooth the transition from resting on the knuckle line to the
// fingertip pads, preserving the original rise and hold duration.
import old from './h-quadruped-palm-lift-r3.js';
const s=structuredClone(old);
s.id='h-quadruped-palm-lift-r4';
s.revisionOf=old.id;
const t=s.timeline.tracks;
for(const [i,[,u]] of t.lift.entries()){
  const bump=(mid,width)=>Math.exp(-(((u-mid)/width)**2));
  const roll=bump(.48,.108), peak=bump(.645,.09);
  for(const [side,key] of [['left','k1'],['right','k10']]){
    t[key][i][1]+=.00023*peak-.00112*roll-.00022*bump(.89,.16);
    for(const j of [0,4,8,12])s.v5r2.hands[side][i][j]-=.18*bump(.56,.06);
  }
}
export default s;
