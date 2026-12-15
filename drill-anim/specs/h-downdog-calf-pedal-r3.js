// The toe pad deforms as the shoe bends. Compensate the measured travel
// of the bottom row of toe vertices without changing heel height.
import original from './h-downdog-calf-pedal-r2.js';
const spec = structuredClone(original);
spec.id = 'h-downdog-calf-pedal-r3';
const T = spec.timeline.tracks;
for(const [side,xKey,tiltKey] of [['left','k0','k3'],['right','k4','k7']]){
  if(spec.pose.deltas[xKey].feet[side].ankle[0]!==1) throw Error('Unexpected ankle track');
  for(const [i,row] of T[xKey].entries()){
    const u=(T[tiltKey][i][1]-4)/36;
    row[1]-=u*(.002711+.00017*(1-u));
  }
}
export default spec;
