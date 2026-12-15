import prior from './h-towel-pass-lfx2.js';
import {add, armDir, build, DEG, keys, mul, REST, sg} from './_home-armfix-r1.mjs';

const duration = prior.timeline.duration;
const pass = keys([[0,0],[.4,0],[3.4,1],[4.2,1],[7.2,0]], duration);
const pelvis = [0, .9565, .006];
const reach = .4839;
const abduction = 14;
const flexion = t => 34 + 178 * pass(t);

function hand(side) {
  const g = sg(side);
  const shoulder = add(REST.shoulder(side), [0, pelvis[1] - REST.pelvis[1], pelvis[2] - REST.pelvis[2]]);
  const wrist = t => add(shoulder, mul(armDir(side, flexion(t), abduction), reach));

  // Rotate the overhand V5 frame with the sweep, with its grip bore facing inward.
  const orient = (t, [x, y, z]) => {
    const a = -flexion(t) * DEG;
    return [-g * z, -g * x * Math.cos(a) - y * Math.sin(a), -g * x * Math.sin(a) + y * Math.cos(a)];
  };
  return {
    mode: 'free', frame: 'world', wrist,
    finger: t => orient(t, [g * .98253144, .05483374, .17783482]),
    normal: t => orient(t, [g * .06068526, -.99777448, -.02762938]),
    pole: t => {
      const [x, y, z] = wrist(t), a = -flexion(t) * DEG;
      return [x + g * .4, y + .048 * Math.sin(a), z - .048 * Math.cos(a)];
    },
  };
}

const descriptor = {
  ...prior.pose.base,
  pelvis,
  hands: {left: hand('left'), right: hand('right')},
  feet: {
    left: {mode: 'floor', at: [.10, 0], heading: 0},
    right: {mode: 'floor', at: [-.10, 0], heading: 0},
  },
};
const {base, deltas, tracks} = build(duration, descriptor, {pass});

export default {
  ...prior, id: 'h-towel-pass-r12', revisionOf: prior.id, fps: 30,
  alignBendPlanes: true, breath: 0,
  keyFrames: [.2, 79 / 30, 3.8],
  qaStatus: 'motion-audit-candidate-awaiting-review',
  pose: {base, deltas}, timeline: {duration, tracks},
  fixedTowelGrip: {...prior.fixedTowelGrip, armAbductionDegrees: abduction, shoulderWristReachM: reach},
  qa: {...prior.qa, straight: [{j: 'elbow.left', min: 172}, {j: 'elbow.right', min: 172}]},
};
