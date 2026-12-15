import base from './h-band-pull-apart-r4.js';
const s=structuredClone(base);
s.id='h-band-pull-apart-r5';
s.revisionOf=base.id;
// Align both knee bend planes to the original splayed foot stance.
s.pose.base.feet.left.poleLow[0]=.096;
s.pose.base.feet.right.poleLow[0]=-.096;
export default s;
