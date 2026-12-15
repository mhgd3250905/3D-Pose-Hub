import original from './h-half-kneeling-overhead-reach-r2.js';
const s=structuredClone(original);
s.id='h-half-kneeling-overhead-reach-r3';
s.revisionOf=original.id;
// Keep the chest upright with a smaller posterior tilt so the spine fits at the loop seam.
const b=s.pose.base;
b.hips.rot[0][1]=4;
b.chest.waist[0][1]=-4;
b.pelvis[0]=.05117;
export default s;
