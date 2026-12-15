import original from './obliques-B-lfx2.js';
const s=structuredClone(original);
s.id='obliques-B-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import press from './h-band-pallof-r5.js';
// The two IDs share the same post, handle, fixed fists and press cadence.
s.timeline=structuredClone(press.timeline);
s.pose=structuredClone(press.pose);
s.props=structuredClone(press.props);
// Match forearm roll to the aligned elbow axes at both ends of the press.
for(const [i,fold,reach] of [['k10',84,62],['k21',-58,-58]]){
  s.timeline.tracks[i]=s.timeline.tracks.press.map(([t,u])=>[t,fold+(reach-fold)*u,'linear']);
}
export default s;
