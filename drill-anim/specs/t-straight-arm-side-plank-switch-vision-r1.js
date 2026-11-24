import previous from './t-straight-arm-side-plank-switch.js';
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
import { mix, perFrame } from '../lib/flare2-r3.mjs';

const spec = structuredClone(previous);
spec.id = 't-straight-arm-side-plank-switch-vision-r1';
spec.revisionOf = previous.id;
const duration = spec.timeline.duration;

// Roll off the fingertips as the load transfers to the opposite palm.
// Keep the same fixed palm position and arm sweep on both sides.
const release = keys([[0, 0], [0.50, 0], [0.82, 1], [4.65, 1], [5.0, 0]], duration);
// At weight transfer the contact pivots from the palm onto the fingertips.
// These millimetre offsets use the lowest visible V5 vertices on the mat.
const floorOffsetMm = keys([
  [0, 4.4], [15, 4.4], [16, 6.2], [17, 7.3], [18, -0.7], [19, 0],
  [146, 0], [147, 0.7], [148, 9.2], [149, 6], [150, 4.4],
].map(([frame, mm]) => [frame / 30, mm]), duration);

for (const [side, delay] of [['right', 0], ['left', 6]]) {
  const hand = spec.pose.base.hands[side];
  Object.assign(hand.plant, {
    mode: 'fingertips', finger: [-1, 0, 0], normal: [0, -1, 0], clear: 0,
  });

  const lift = t => release(t - delay);
  const pitch = t => 65 * Math.PI / 180 * lift(t);
  const roll = side + 'PalmRoll';
  const liftOff = side + 'FingerDrop';
  spec.timeline.tracks[roll] = track(duration, t => 1 - Math.cos(pitch(t)));
  spec.timeline.tracks[liftOff] = track(duration, t => Math.sin(pitch(t)));
  spec.pose.deltas[roll] = { hands: { [side]: { plant: { finger: [0, 0, 0], normal: [0, 0, 0] } } } };
  spec.pose.deltas[liftOff] = { hands: { [side]: { plant: { finger: [-1, -1, 0], normal: [1, -1, 0] } } } };
  const floorTrack = side + 'PalmHeight';
  spec.timeline.tracks[floorTrack] = track(duration, t =>
    (floorOffsetMm(t - delay) + (side === 'left' ? 0.9 : 0)) / 1000);
  spec.pose.deltas[floorTrack] = { hands: { [side]: { plant: { clear: 1 } } } };
  spec.v5r2.hands[side] = perFrame(duration, t => mix({ flat: 1 - lift(t), relax: lift(t) }));
}

export default spec;
