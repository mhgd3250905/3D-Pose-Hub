// The original band had an 8 mm radius inside fingers wrapped at 16 mm.
// Match the visible handle sleeve to the grip and cover the thumb end too.
import base from './h-band-squat-to-row-r2.js';
const s=structuredClone(base);
s.id='h-band-squat-to-row-r3';
s.revisionOf=base.id;
for (const [index,grip] of [[7,s.v5.grip],[9,s.v5.grip2]]) {
  const sleeve=s.props[index];
  sleeve.r=grip.r;
  sleeve.colour='#443b3c';
  sleeve.to.offset[2]=.068;
  grip.z0=sleeve.from.offset[2];
  grip.z1=sleeve.to.offset[2];
}
export default s;
