// Keep the palm clearances on the raised thigh within the 1 mm
// contact tolerance in the original seated knee lift.
import original from './n-seated-knee-lift-r4.js';
const s=structuredClone(original);
s.id='n-seated-knee-lift-r5';
for(const [side,offset] of [['left',.00105],['right',.00085]]){
  const key=Object.keys(s.pose.deltas).find(k=>s.pose.deltas[k].hands?.[side]?.palmAt?.[1]===1);
  if(!key)throw Error('Missing palm height');
  for(const row of s.timeline.tracks[key])row[1]-=offset;
}
export default s;
