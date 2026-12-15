import source from './h-side-plank-band-row-r2.js';
const s=structuredClone(source);
s.id='h-side-plank-band-row-r4';
s.revisionOf=source.id;
const b=s.pose.base;
// Adjust the trunk above the fixed pelvis to let the forearm lie flat.
b.chest.waist[0][1]+=1.6;
b.hands.left.palmAt[1]=.0048;
export default s;
