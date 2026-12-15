// Keep the wall hand and the supporting foot fixed. Turn the ribs first, then add a
// smaller opening during the hold while shifting weight over the stance.
import old from './h-wall-pec-r7.js';
import { build, keys } from './_home-armfix-r1.mjs';

const duration = old.timeline.duration;
const turn = keys([[0, 0], [0.4, 0], [2.6, 1], [5.2, 1], [7.2, 0]], duration);
const deepen = keys([[0, 0], [2.6, 0], [3.9, 1], [5.2, 0]], duration);
const pose = structuredClone(old.pose.base);
const shoulderY = 1.345692;
pose.pelvis = t => [
  0.01 - 0.023 * turn(t),
  0.950970171859,
  0.004045798312 - 0.052 * turn(t) - 0.012 * deepen(t),
];
pose.hips.rot = [[[0, 1, 0], t => -4 + 10 * turn(t)]];
pose.chest.waist = [[[0, 1, 0], t => -4 + 14 * turn(t) + 6 * deepen(t)]];
pose.shoulders = { right: [0, -0.012, 0] };
// Step away from the wall during the second opening, then set the foot back.
const step = keys([[0,0],[2.6,0],[3.52,1],[4.45,1],[5.37,0]],duration);
pose.feet.left.at = [t=>.028+.105*step(t), -.012];
pose.feet.left.floor = t=>.026*Math.sin(Math.PI*step(t));
pose.feet.left.heading = 6;
pose.feet.right.heading = 0;

const { poleUp, ...rightHand } = pose.hands.right;
pose.hands.right = {
  ...rightHand,
  wrist: [-0.522, shoulderY, -0.33],
  finger: [0, 0, -1],
  normal: [-1, 0, 0],
  pole: [-0.88, shoulderY, -0.14],
  upperArmTwist: 0,
  elbowTwist: -80,
};
pose.hands.left.elbowTwist = -29.2;

const { base, deltas, tracks } = build(duration, pose, { turn });
const s={
  ...old,
  id: 'h-wall-pec-r8',
  revisionOf: old.id,
  alignBendPlanes: true,
  alignClavicles: true,
  solveShoulders: true,
  breath: 0,
  timeline: { duration, tracks },
  pose: { base, deltas },
  props: [{ ...old.props[0], at: [-0.55125, 0, -0.43] }],
  camera: { ...old.camera, at: 3.9 },
  stillAt: 3.9,
  keyFrames: [0.2, 2.6, 3.0667, 3.9],
};
s.qa={...old.qa,pins:old.qa.pins.filter(p=>p.c!=='footL')};
export default s;
