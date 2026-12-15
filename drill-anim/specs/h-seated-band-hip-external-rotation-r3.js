import old from './h-seated-band-hip-external-rotation-r2.js';

// Seat the palm surfaces on the thighs while keeping both wrists steady.
const s=structuredClone(old);
s.id='h-seated-band-hip-external-rotation-r3';
s.revisionOf=old.id;
s.pose.base.hands.left.wrist[1]=.6349;
s.pose.base.hands.right.wrist[1]=.65625;
export default s;
