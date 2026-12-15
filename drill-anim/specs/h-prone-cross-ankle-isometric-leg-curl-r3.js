// Show the approach and release around the original five-second isometric hold.
// Positions are in metres. +X points to the head and +Z to the right side.
import original from './h-prone-cross-ankle-isometric-leg-curl.js';
import { TH, SH, REST, DEG, sg, add, sub, mul, norm, restToWorld, rot, build } from './_home-armfix-r1.mjs';
import { footRot } from '../lib/foot-orient.mjs';

const { hips } = original.pose.base;
const pelvis = [-.45, .1226, 0];
const x = [1, 0, 0];
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = (a, b) => a.map((_, i) => a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]);

// Read the flexion plane relative to the swing-only thigh and shin.
function legRoll(hips, sign, H, K, F) {
  const a = norm(sub(K, H)), b = norm(sub(F, K));
  const normal = norm(cross(a, b));
  const ref = restToWorld(hips, x);
  const turn = (axis, bind) => {
    const start = restToWorld(hips, norm(bind));
    const swing = cross(start, axis);
    const side = add(add(ref, cross(swing, ref)),
      mul(cross(swing, cross(swing, ref)), 1 / (1 + dot(start, axis))));
    return Math.atan2(dot(cross(side, normal), axis), dot(side, normal)) / DEG;
  };
  return [turn(a, [sign * .001029, -.999995, .002965]), turn(b, [sign * .002093, -.998097, -.061633])];
}

function leg(side, riseDeg, acrossDeg, tip, roll) {
  const sign = sg(side), left = side === 'left';
  const H = add(pelvis, restToWorld(hips, sub(REST.hip(side), REST.pelvis)));
  const y = left ? .075 : .079, z = -sign * .111;
  const K = [H[0] - Math.sqrt(TH ** 2 - (y - H[1]) ** 2 - (z - H[2]) ** 2), y, z];
  const rise = riseDeg * DEG, across = acrossDeg * DEG;
  const shin = [-Math.cos(rise) * Math.cos(across), Math.sin(rise), Math.cos(rise) * Math.sin(across)];
  const ankle = add(K, mul(shin, SH));
  const [thigh, calf] = legRoll(hips, sign, H, K, ankle);
  const normal = norm(cross(sub(K, H), shin));
  const up = mul(shin, -1), toes = rot(cross(normal, up), normal, tip);
  const [axis, angle] = footRot(rot(toes, shin, roll), rot(up, shin, roll), [0, 1, 0])[0];
  // Continue smoothly through 180 degrees. Share the cross-leg turn between
  // hip, shin and ankle while keeping the front of the thigh on the mat.
  return {
    ankle, pole: K, thighTwist: .635 * thigh, kneeTwist: calf + .52 * roll,
    axis: axis[2] > 0 ? mul(axis, -1) : axis, angle: axis[2] > 0 ? 360 - angle : angle,
  };
}

function sample(t) {
  const f = Math.max(0, Math.min(45, 30 * t, 30 * (8 - t)));
  const ease = (a, b) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (f - a) / (b - a))))) / 2;
  // The right heel leads. Lift the left shoe clear of it before crossing
  // and settling against the distal right calf. Retrace the arc to release.
  const start = ease(0, 21), curl = ease(22, 45);
  const lift = ease(5, 28), crossOver = ease(12, 39), roll = ease(10, 37);
  const lower = ease(28, 45), press = ease(24, 45);
  return {
    right: leg('right', 9 + 22 * start + 12 * curl, 4 - 5.5 * start, 29 + start, -5 * start),
    left: leg('left', 9 + 46 * lift - 7 * lower, -4 + 66.18 * crossOver, 30.3 + .7 * lift - 44 * press, 30 * roll),
  };
}
const cycle = Array.from({ length: 270 }, (_, i) => sample(i / 30));
const foot = side => {
  const at = t => cycle[Math.round(t * 30) % cycle.length][side];
  return {
    mode: 'free', frame: 'world', ankle: t => at(t).ankle, pole: at(0).pole,
    rot: [[t => at(t).axis, t => at(t).angle]],
    thighTwist: t => at(t).thighTwist, kneeTwist: t => at(t).kneeTwist,
  };
};
const hand = side => ({
  ...original.pose.base.hands[side],
  wrist: [.238, .0315, -.165 * sg(side)], pole: [.093, .0533, -.338 * sg(side)],
  finger: [.728, 0, .686 * sg(side)],
});
const controls = build(9, {
  ...original.pose.base, pelvis, hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { resistance: original.timeline.tracks.resistance });

export default {
  ...original, id: 'h-prone-cross-ankle-isometric-leg-curl-r3',
  // Compensate for the higher pelvis without changing the head's world pitch.
  v5r2: { ...original.v5r2, head: original.v5r2.head.map(() => [0, 0, 0, 31.9, -.9]) },
  pose: { base: controls.base, deltas: controls.deltas },
  timeline: { duration: 9, tracks: controls.tracks },
  qa: { ...original.qa, pins: original.qa.pins.filter(pin => pin.c !== 'footR') },
};
