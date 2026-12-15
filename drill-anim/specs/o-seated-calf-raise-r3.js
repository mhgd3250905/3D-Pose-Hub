// Bring both heels a little closer to the chair. Keep the toe hinge,
// original raises and pauses. Match the seat to the sitting surface.
import original from './o-seated-calf-raise-r2.js';
const s=structuredClone(original);
s.id='o-seated-calf-raise-r3';
s.pose.base.pelvis[1]=.53955;
for(const row of s.timeline.tracks.depth)row[1]-=.041;
export default s;
