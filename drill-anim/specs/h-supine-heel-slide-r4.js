// Heel slide with a fixed pelvis. Slide the left heel away, pause and return.
import previous from './h-supine-heel-slide-r2.js';
import { build, keys, rot, sub } from './_home-armfix-r1.mjs';

// Keep the original 8 s one-rep demonstration. Show the 1.5/.5/1.5 s
// training phases at half speed with half a second at either end.
const duration = 8;
const slide = keys([[0,0],[.5,0],[3.5,1],[4.5,1],[7.5,0]], duration);

// Back out the pelvis from the two supine rest offsets. Fix its tilt
// independently of the lower trunk so the low back stays on the mat.
const Z = [0,0,1], shoulder = [-.405,.1012,0];
const tilt = 12.4, lower = -12.45, upper = 4.45;
const waist = sub(shoulder, rot([-.28470529,-.00869729,0], Z, upper));
const pelvis = sub(waist, rot([-.12201651,-.00372741,0], Z, lower));
const hands = {};
for (const [s,g] of [['left',-1],['right',1]]) {
  hands[s] = {
    mode: 'free', frame: 'world', wrist: [.06765,g < 0 ? .02992 : .02922,g*.265],
    finger: [1,0,g*.05], normal: [0,-1,0], relax: 0,
    poleUp: [-.35*g,1.1,-.1], upperArmTwist: -60*g, elbowTwist: -74*g,
  };
}
const motion = build(duration, {
  pelvis, hips: { up: [-1,0,0], front: [0,1,0], rot: [[Z,tilt]] },
  chest: { body: [[Z,lower-tilt]], waist: [[Z,upper-lower]] },
  hands,
  feet: {
    // A slight initial pitch selects the heel instead of the whole sole.
    // Let the forefoot rise as the knee opens, with no lateral ankle drift.
    left: { mode: 'floor', at: t => [.43 + .415*slide(t),-.110], heading: 90,
      pitch: t => -.10 - 57.90*slide(t), floor: .0002, pole: [.30,.65,-.100],
      thighTwist: t => 2.76 - 3.2*slide(t) - 1.6*slide(t)*(1-slide(t)),
      kneeTwist: t => -2.28 + 1.23*slide(t) },
    right: { mode: 'floor', at: [.43,.110], heading: 90,
      pitch: 0, floor: .0002, pole: [.30,.65,.100], thighTwist: -2.76, kneeTwist: 2.28 },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide });
export default {
  ...previous, id: 'h-supine-heel-slide-r4', revisionOf: previous.id, breath: 0,
  // Preserve the shoulder anchor on the shorter segmented spine. The
  // legacy solver caps the correction and displaces both palms and the head.
  v5: { headFlexDeg: 0, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  stillAt: 4, keyFrames: [0,.5,2,3.5,4,4.5,6,7.5,8],
  reviewed: false, releaseEligible: false,
};
