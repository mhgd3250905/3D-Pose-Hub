// R3 support correction. Keep both 22 degree efforts, the ankle
// trajectory, the band, the cuff and the chair in their original places.
import source from './h-seated-band-hip-external-rotation.js';

const s = structuredClone(source);
s.id = 'h-seated-band-hip-external-rotation-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
const b = s.pose.base;
// The planted foot sits lower than the working one. Balance the two
// seat contacts about the working hip and level the shoulders again.
b.pelvis = [-.00306, .6063, -.061];
b.hips.rot = [[[0, 0, 1], 3.5]];
b.chest = { waist: [[[0, 0, 1], -3.5]] };
// The aligned knee plane already follows the shin. Do not apply
// the same external rotation again through a separate thigh twist.
for (const [key, delta] of Object.entries(s.pose.deltas)) {
  if (delta.feet?.right?.thighTwist) {
    delete s.timeline.tracks[key];
    delete s.pose.deltas[key];
  }
}
b.feet.left.heading = 15;
for (const side of ['left', 'right']) {
  const hand = b.hands[side];
  hand.relax = 0;
  hand.elbowTwist = side === 'left' ? -10 : 5;
  hand.finger = [0, -.25, 1];
  hand.wrist[1] = side === 'left' ? .6382 : .6576;
}
export default s;
