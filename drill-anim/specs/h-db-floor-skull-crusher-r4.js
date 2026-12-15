import original from './h-db-floor-skull-crusher-r3.js';
const s=structuredClone(original);
s.id='h-db-floor-skull-crusher-r4';
s.revisionOf=original.id;
// Equal pelvis and torso angles remove the history-dependent spine split.
// Preserve the shoulder position and the arm path with a small lumbar curve.
const b=s.pose.base;
const angle=3.33939631;
b.pelvis[1]=.10567636;
b.hips.rot[0][1]=angle;
b.chest.body[0][1]=-12.98;
b.chest.waist[0][1]=12.98;
export default s;
