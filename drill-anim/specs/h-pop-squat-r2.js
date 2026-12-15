// Two 2.5-second pop squats. Change stance in flight, then roll the
// heel down around a stationary V6 forefoot on landing.
import original from './h-pop-squat.js';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, UA, FA, REST, sg, reach, midJoint, bodyX, rotV, nrm, cross, dot, add, sub, mul, lerp, win } from './_fb4a-body.mjs';

const duration = 5, rad = Math.PI / 180;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const hips = pitch => ({ up, front, rot: [[x, pitch]] });
const hipX = REST.hip('left')[0], wide = .3, yaw = 30, back = -.15;
const curve = pts => keys(pts, 75);
const tiltAt = curve([[0, 2], [3, 2], [9, 12], [16, 4], [24, 4], [34, 23], [43, 23], [52, 4], [60, 4], [65, 12], [74, 2]]);
const zAt = curve([[0, 0], [3, 0], [9, -.05], [16, -.036], [24, -.036], [34, back], [43, back], [52, -.036], [60, -.036], [65, -.05], [74, 0]]);
const armAt = curve([[0, 8], [3, 8], [9, -14], [23, 56], [34, 90], [43, 90], [56, 25], [65, -10], [74, 8]]);
const spread = i => win(i, 16, 24) - win(i, 52, 60);
const toeAngle = curve([[0, 0], [16, 0], [20, 7], [24, 0], [52, 0], [56, 7], [60, 0]]);

function pitchAt(i) {
  if (i >= 9 && i <= 16) return 20 * ((i - 9) / 7) ** 3;
  if (i > 16 && i < 24) return 20 - 4 * win(i, 16, 24);
  if (i >= 24 && i < 29) return 16 * ((29 - i) / 5) ** 2;
  if (i >= 45 && i <= 52) return 20 * ((i - 45) / 7) ** 3;
  if (i > 52 && i < 60) return 20 - 4 * win(i, 52, 60);
  if (i >= 60 && i < 65) return 16 * ((65 - i) / 5) ** 2;
  return 0;
}
function footAt(i) {
  const w = spread(i), pitch = pitchAt(i), a = pitch * rad, heading = lerp(5, yaw, w);
  const fwd = rotV(front, up, heading);
  const roll = .1457756 * (1 - Math.cos(a)) + .0640208 * Math.sin(a);
  const pad = .02014 + .00048 * Math.sin(Math.PI * pitch / 62);
  const y = pad + .1457756 * Math.sin(a) + .0640208 * Math.cos(a);
  const A = add([lerp(.065, wide, w), y, 0], mul(fwd, roll));
  return { A, pitch, heading };
}
function vertical(i, angle) {
  const { A } = footAt(i);
  return Math.sqrt(reach(TH, SH, angle) ** 2 - (A[0] - hipX) ** 2 - (A[2] - zAt(i)) ** 2);
}
const stance = (i, k) => footAt(i).A[1] + vertical(i, k);

// Solve depth from the hip-to-knee slope and the direction of the shoe.
const slope = 3 * rad, delta = [wide - hipX, 0, -back];
const axis = rotV(x, up, yaw), forward = rotV(front, up, yaw);
const travel = Math.sqrt((TH * Math.cos(slope)) ** 2 - dot(delta, axis) ** 2) - dot(delta, forward);
const shinY = Math.sqrt(SH ** 2 - travel ** 2);
const bottom = footAt(36).A[1] + shinY + TH * Math.sin(slope);

const dip = stance(9, 132);
const jumps = [
  { start: 16, end: 24, before: 9, after: 34, from: dip, to: bottom, k0: 150, k1: 132 },
  { start: 52, end: 60, before: 43, after: 65, from: bottom, to: dip, k0: 136, k1: 151 },
];
function cubic(u, a, b, duration, v0, v1) {
  return lerp(a, b, u * u * (3 - 2 * u)) + duration * u * (1 - u) * (v0 * (1 - u) - v1 * u);
}
// Match the vertical velocities at both ends of each airborne parabola.
function hipHeight(i) {
  if (i < 9) return stance(i, 170 - 38 * win(i, 3, 9));
  if (i > 65) return stance(i, 132 + 38 * win(i, 65, 74));
  if (i >= 34 && i <= 43) return bottom;
  const { start, end, before, after, from, to, k0, k1 } = jumps[i < 34 ? 0 : 1];
  const y0 = stance(start, k0), y1 = stance(end, k1), time = (end - start) / 30;
  const v0 = (y1 - y0) / time + 4.905 * time, v1 = v0 - 9.81 * time;
  if (i < start) return cubic((i - before) / (start - before), from, y0, (start - before) / 30, 0, v0);
  if (i > end) return cubic((i - end) / (after - end), y1, to, (after - end) / 30, v1, 0);
  const u = (i - start) / 30;
  return y0 + u * (v0 - 4.905 * u);
}

function sample(i) {
  const tilt = tiltAt(i), w = spread(i);
  const H = [hipX, hipHeight(i), zAt(i)];
  const { A, pitch, heading } = footAt(i);
  const jump = jumps.find(({ start, end }) => i > start && i < end);
  if (jump) {
    const u = (i - jump.start) / (jump.end - jump.start);
    const angle = lerp(jump.k0, jump.k1, u) - 4 * Math.sin(Math.PI * u);
    A[1] = H[1] - vertical(i, angle);
  }
  const pelvis = sub(H, bodyX([0, 0, 0], hips(tilt)).hip('left'));
  const shoulder = bodyX(pelvis, hips(tilt)).shoulder('left');
  // Intersect the knee circle with the plane through the shoe centreline.
  // Limit the steering as the legs extend on takeoff and landing.
  const direction = sub(A, H), length = Math.hypot(...direction);
  const along = nrm(direction);
  const center = add(H, mul(along, (TH ** 2 - SH ** 2 + length ** 2) / (2 * length)));
  const lateral = rotV(x, up, heading);
  const across = nrm(sub(lateral, mul(along, dot(lateral, along))));
  const radius = Math.sqrt(TH ** 2 - dot(sub(center, H), sub(center, H)));
  const c = dot(lateral, sub(A, center)) / (radius * dot(lateral, across));
  const weight = Math.max(-.5, Math.min(.45 * w + .028, c));
  const guide = add(mul(across, weight), mul(cross(along, across), Math.sqrt(1 - weight ** 2)));
  const K = midJoint(H, A, TH, SH, add(H, guide));
  const swing = armAt(i) * rad;
  const finger = nrm([.15 - .10 * Math.max(0, Math.sin(swing)), -Math.cos(swing), Math.sin(swing)]);
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 171)));
  const elbow = add(shoulder, [.28, -Math.sin(swing), -Math.cos(swing)]);
  return { pelvis, tilt, A, K, pitch, heading, elbow, finger, wrist, hinge: toeAngle(i) - pitch };
}

const cycle = Array.from({ length: 75 }, (_, i) => sample(i));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const hands = {}, feet = {};
for (const s of ['left', 'right']) {
  const sign = sg(s);
  const mirror = key => t => {
    const [a, b, c] = at(t)[key];
    return [sign * a, b, c];
  };
  feet[s] = {
    mode: 'free', frame: 'world', ankle: mirror('A'), pole: mirror('K'),
    rot: [[x, t => at(t).pitch], [up, t => sign * at(t).heading]],
  };
  hands[s] = {
    mode: 'free', frame: 'world', wrist: mirror('wrist'), pole: mirror('elbow'),
    finger: mirror('finger'), normal: [-sign, 0, 0], elbowTwist: -18 * sign,
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).tilt), hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, {
  hinge: t => at(t).hinge,
  squat: t => Math.max(0, Math.min(1, (.95 - at(t).pelvis[1]) / .416)),
});
export default {
  ...original, id: 'h-pop-squat-r2', revisionOf: original.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  keyFrames: [0, 16 / 30, 20 / 30, 1.2, 56 / 30, 2.3],
};
