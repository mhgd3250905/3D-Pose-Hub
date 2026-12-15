import prior from './h-towel-behind-lfx1.js';
import {build, keys, REST, DEG, sg} from './_home-armfix-r1.mjs';

const duration = prior.timeline.duration;
const lift = keys([[0,0],[.2,0],[1.6,1],[2.8,1],[4,0],[4.2,0],[5.6,1],[6.8,1]], duration);
const pelvis = [0, .9565, .006];
const reach = .4839;
const wristHalfWidth = .198;
const extension = t => (9 + 38 * lift(t)) * DEG;
const shift = t => [0, -.003 * lift(t), -.01 * lift(t)];

function hand(side) {
  const g = sg(side);
  const shoulder = REST.shoulder(side);
  const sagittalReach = Math.sqrt(reach**2 - (wristHalfWidth - shoulder[0] * g)**2);
  // The V5 grip bore is hand-local Z. Keep it along the towel, with mirrored palms facing back.
  const orient = (t, [x, y, z]) => {
    const a = extension(t);
    return [-g * z, -g * x * Math.cos(a) - y * Math.sin(a), -g * x * Math.sin(a) + y * Math.cos(a)];
  };
  const wrist = t => {
    const a = extension(t), [, drop, retract] = shift(t);
    return [g * wristHalfWidth,
      shoulder[1] + pelvis[1] - REST.pelvis[1] + drop - sagittalReach * Math.cos(a),
      shoulder[2] + pelvis[2] - REST.pelvis[2] + retract - sagittalReach * Math.sin(a)];
  };
  return {
    mode: 'free', frame: 'world', wrist,
    finger: t => orient(t, [g * .98253144, .05483374, .17783482]),
    normal: t => orient(t, [g * .06068526, -.99777448, -.02762938]),
    // The elbow stays slightly outboard. Follow the extension angle to keep the forearm roll stable.
    pole: t => {
      const [x, y, z] = wrist(t), a = extension(t);
      return [x + g * .4, y + .048 * Math.sin(a), z - .048 * Math.cos(a)];
    },
  };
}

const descriptor = {
  ...prior.pose.base,
  pelvis,
  shoulders: {shift},
  hands: {left: hand('left'), right: hand('right')},
  feet: {
    left: {mode: 'floor', at: [.10, 0], heading: 0},
    right: {mode: 'floor', at: [-.10, 0], heading: 0},
  },
};
const {base, deltas, tracks} = build(duration, descriptor, {lift});

export default {
  ...prior, id: 'h-towel-behind-r8', revisionOf: prior.id, fps: 30,
  alignBendPlanes: true, breath: 0,
  pose: {base, deltas}, timeline: {duration, tracks},
  fixedTowelGrip: {...prior.fixedTowelGrip, wristElbowPathsUnchanged: false},
  qa: {...prior.qa, straight: [{j: 'elbow.left', min: 172}, {j: 'elbow.right', min: 172}]},
};
