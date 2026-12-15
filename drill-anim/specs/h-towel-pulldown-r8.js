
import prior from './h-towel-pulldown-lfx2.js';
import {build, keys, REST, DEG, sg, add, sub, mul, norm} from './_home-armfix-r1.mjs';

const duration = prior.timeline.duration;
const pull = keys([[0,0],[.4,0],[1.8,1],[2.4,1],[4,0],[4.4,0],[5.8,1],[6.4,1]], duration);
const pelvis = [0, .9565, .006];
const wristHalfWidth = .359;
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

function hand(side) {
  const g = sg(side);
  const shoulder = add(REST.shoulder(side), sub(pelvis, REST.pelvis));
  const wrist = t => {
    const p = pull(t);
    return [g * wristHalfWidth, 1.796 - .349 * p, .117 + .078 * p + .032 * Math.sin(Math.PI * p)];
  };
  // Keep each V5 grip's +Z bore pointing inwards along the taut towel.
  // Roll the hand about the bore as the forearm tilts from overhead to the chest.
  const orient = (t, [x, y, z]) => {
    const p = pull(t), roll = (-12 - p * (13 + p * (35.5 - 4 * p))) * DEG;
    return [-g * z, g * x * Math.cos(roll) - y * Math.sin(roll),
      -g * x * Math.sin(roll) - y * Math.cos(roll)];
  };
  const pole = t => {
    const target = wrist(t);
    const along = norm(sub(target, shoulder));
    const lateral = [g, 0, 0];
    const out = norm(sub(lateral, mul(along, dot(lateral, along))));
    const transverse = mul(cross(along, out), g);
    const p = pull(t), bend = (-6.9 - p * (1.7 + 1.0 * p)) * DEG;
    return add(add(shoulder, mul(sub(target, shoulder), .5)),
      add(mul(out, .4 * Math.cos(bend)), mul(transverse, .4 * Math.sin(bend))));
  };
  return {
    mode: 'free', frame: 'world', wrist, pole,
    finger: t => orient(t, [g * .98253144, .05483374, .17783482]),
    normal: t => orient(t, [g * .06068526, -.99777448, -.02762938]),
  };
}

const {hips, chest, ...priorBase} = prior.pose.base;
const {base, deltas, tracks} = build(duration, {
  ...priorBase, pelvis,
  hands: {left: hand('left'), right: hand('right')},
  feet: {
    left: {mode: 'floor', at: [.10, 0], heading: 0},
    right: {mode: 'floor', at: [-.10, 0], heading: 0},
  },
}, {pull});

export default {
  ...prior, id: 'h-towel-pulldown-r8', revisionOf: prior.id, fps: 30,
  alignBendPlanes: true, breath: 0, pose: {base, deltas}, timeline: {duration, tracks},
  fixedTowelGrip: {...prior.fixedTowelGrip, wristElbowPathsUnchanged: false},
};

