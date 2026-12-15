// Seated single-knee drop. Keep both ankle pivots and both palms in place.
import old from './n-seated-ir-drop-r2.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, len, nrm, TH, SH, UA, FA, bodyX, reach, midJoint, cross, dot, rotV, bisect } from './_fb4a-body.mjs';

const right = keys([[0, 0], [.3, 0], [1.8, 1], [2.8, 1], [3.9, 0]], 8);
const left = t => right(t + 4), drop = t => Math.max(right(t), left(t));
const hips = lean => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -lean]] });
const rest = bodyX([0, .15, 0], hips(31)).shoulder('left');
const armLength = reach(UA, FA, 175), wristY = .02975;
const wristZ = rest[2] - Math.sqrt(armLength ** 2 - (rest[1] - wristY) ** 2 - (.18 - rest[0]) ** 2);
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [.18 * sign, wristY, wristZ],
  finger: [.15 * sign, 0, -1], normal: [0, -1, 0], pole: [.3 * sign, .27, -.65], relax: 0,
});

// The contact area under the hips changes as the thigh turns. Match its height
// and solve a small lean adjustment so both elbows keep their initial angle.
const height = t => .15 + .01 * (1 - (1 - drop(t)) ** 3);
const cache = new Map();
function pose(t) {
  if (!cache.has(t)) {
    const p = [0, height(t), 0];
    const error = a => len(sub(bodyX(p, hips(a)).shoulder('left'), [.18, wristY, wristZ])) - armLength;
    const lean = bisect(error, 20, 48);
    const axis = [0, -Math.cos(lean * DEG), Math.sin(lean * DEG)];
    cache.set(t, { body: bodyX(p, hips(lean)), lean, axis });
  }
  return cache.get(t);
}

function foot(side, phase) {
  const sign = sg(side);
  function point(t) {
    const { body, axis } = pose(t), hip = body.hip(side), a = phase(t);
    // Approximate ankle height for pole construction only. Floor mode computes
    // the actual support point from the shoe as it rolls onto its inside edge.
    const ankle = [sign * .278, .084 + .016 * Math.sin(114 * a * DEG), .435];
    const pole = add(hip, rotV([sign * .1, 1, 0], sub(ankle, hip), sign * 88 * a));
    const knee = midJoint(hip, ankle, TH, SH, pole);
    const thigh = nrm(sub(knee, hip)), shin = nrm(sub(ankle, knee)), normal = nrm(cross(thigh, shin));
    const turn = v => {
      const lateral = sub([1, 0, 0], mul(add(axis, v), v[0] / (1 + dot(axis, v))));
      return Math.atan2(dot(cross(lateral, normal), v), dot(lateral, normal)) / DEG;
    };
    return { pole, thigh: turn(thigh), shin: turn(shin) };
  }
  return {
    mode: 'floor', at: [sign * .278, .435], heading: t => sign * (14 - 9 * phase(t)),
    pitch: 0, roll: t => sign * 57 * phase(t), lift: .00035, pole: t => point(t).pole,
    thighTwist: t => point(t).thigh, kneeTwist: t => point(t).shin,
  };
}

const g = build(8, {
  pelvis: [0, height, 0], hips: { ...hips(31), rot: [[[1, 0, 0], t => -pose(t).lean]] },
  hands: { left: hand(1), right: hand(-1) }, feet: { left: foot('left', left), right: foot('right', right) },
  constraints: [], solve: { vars: [], reg: {} },
}, { drop });
export default {
  ...old, id: 'n-seated-ir-drop-r3', revisionOf: old.id, timeline: { duration: 8, tracks: g.tracks },
  pose: { base: g.base, deltas: g.deltas }, reviewed: false, releaseEligible: false,
};
