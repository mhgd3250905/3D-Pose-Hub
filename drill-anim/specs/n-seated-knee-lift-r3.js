// Narrow the gap under each palm across both holds.
import original from './n-seated-knee-lift-r2.js';
const s=structuredClone(original);
s.id='n-seated-knee-lift-r3';
s.props[0].height=.43355;
for(const [side,offset] of [['left',.00296],['right',.00326]]){
  const key=Object.keys(s.pose.deltas).find(k=>s.pose.deltas[k].hands?.[side]?.palmAt?.[1]===1);
  if(!key)throw Error('Missing palm height');
  for(const row of s.timeline.tracks[key])row[1]-=offset;
}
export default s;
