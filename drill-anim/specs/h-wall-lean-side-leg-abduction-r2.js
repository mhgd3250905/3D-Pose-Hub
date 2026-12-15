import original, { CAL, lift } from './h-wall-lean-side-leg-abduction.js';
import { rot, track } from './_home-armfix-r1.mjs';

const pose = structuredClone(original.pose);
const timeline = structuredClone(original.timeline);
const { duration } = timeline;
const hipHand = pose.base.hands.right;
// Close the remaining wall contact gap against the R3 palm surface.
pose.base.hands.left.wrist[0] += 0.001;
pose.base.hands.left.elbowTwist = 66.6;
const inWorld = v => rot(v, [1, 0, 0], CAL.LEAN);

// Keep the hand on the hip without the iterative touch pass, which
// reapplies the pose without bend-plane alignment.
pose.base.hands.right = {
  mode: 'free', frame: 'world', wrist: [0, 0, 0],
  finger: inWorld(hipHand.finger), normal: inWorld(hipHand.normal),
  poleUp: hipHand.poleUp, elbowTwist: 31,
};
// Follow the original right hip contact path through the two lift cycles.
const wristAt = t => {
  const u = lift(t);
  const mid = u * (1 - u);
  return [-0.1431 - 0.0054 * u + 0.019 * mid,
    1.0450 - 0.0098 * u - 0.004 * mid,
    -0.0209 + 0.0022 * u - 0.010 * mid];
};
for (const i of [0, 1, 2]) {
  const channel = 'hipWrist' + i;
  const wrist = [0, 0, 0];
  wrist[i] = 1;
  timeline.tracks[channel] = track(duration, t => wristAt(t)[i]);
  pose.deltas[channel] = { hands: { right: { wrist } } };
}

export default {
  ...original,
  id: 'h-wall-lean-side-leg-abduction-r2',
  revisionOf: original.id,
  alignBendPlanes: true,
  timeline, pose,
};
