// Two mirrored-limb star jumps in four seconds. Finish closing the
// arms and legs one frame before each forefoot landing.
import source from './h-star-jump.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, dot, nrm, len, cross, reach, bodyX, rotV, win, lerp } from './_fb4a-body.mjs';

const { duration } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const hipX = REST.hip('left')[0], narrow = .11, wide = .34, yaw = 7;
const from = 10, take = 17, peak = 24, land = 31, until = 39;
const start = 144, end = 140;
const open = i => win(i, take, peak) - win(i, peak, land - 1);
const push = i => win(i, from, take) - win(i, land, until);
const zAt = i => -.144 + .134 * (win(i, from, take) - win(i, land, until - 2));

function footAt(i) {
  const w = open(i);
  const angle = i <= take ? 25 * (Math.max(i - take + 5, 0) / 5) ** 5 :
    i >= land ? 24 * (Math.max(land + 5 - i, 0) / 5) ** 5 :
      25 + win(i, take, peak) - 2 * win(i, peak, land);
  const heading = yaw, p = angle * DEG;
  const forward = rotV(Z, Y, heading);
  // Pivot over the stationary V6 forefoot, leaving the toe pad flat
  // until lift-off. Release the toe bend gradually in the air.
  const offset = .1457756 * (1 - Math.cos(p)) + .0640208 * Math.sin(p);
  const roll = offset * (1 - w);
  const pad = .02014 + .00048 * Math.sin(Math.PI * angle / 62);
  const y = pad + .1457756 * Math.sin(p) + .0640208 * Math.cos(p);
  const ankle = add([lerp(narrow, wide, w), y, 0], mul(forward, roll));
  return { ankle, heading, angle, toe: 18 * w - angle };
}
function height(i, knee) {
  const { ankle: [x, y, z] } = footAt(i);
  return y + Math.sqrt(reach(TH, SH, knee) ** 2 - (x - hipX) ** 2 - (z - zAt(i)) ** 2);
}
// The hip follows gravity in flight. Use its departure and arrival
// velocities for the two cubic sections on the ground.
const bottom = height(0, 100), y0 = height(take, start), y1 = height(land, end);
const time = (land - take) / 30, v0 = (y1 - y0) / time + 4.905 * time, v1 = v0 - 9.81 * time;
function cubic(u, a, b, dt, va, vb) {
  return lerp(a, b, u * u * (3 - 2 * u)) + dt * u * (1 - u) * (va * (1 - u) - vb * u);
}
function hipY(i) {
  if (i <= from || i >= until) return bottom;
  if (i < take) return cubic((i - from) / (take - from), bottom, y0, (take - from) / 30, 0, v0);
  if (i > land) return cubic((i - land) / (until - land), y1, bottom, (until - land) / 30, v1, 0);
  const t = (i - take) / 30;
  return y0 + t * (v0 - 4.905 * t);
}
function sample(i) {
  const w = open(i), tilt = 25 - 22 * push(i);
  const hip = [hipX, hipY(i), zAt(i)], { ankle, heading, angle, toe } = footAt(i);
  if (i > take && i < land) {
    const k = i < peak
      ? lerp(start, 174, 1 - (Math.max(peak - 2 - i, 0) / 5) ** 2)
      : lerp(174, end, (Math.max(i - peak - 2, 0) / 5) ** 2);
    ankle[1] += hip[1] - height(i, k);
  }
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), X, tilt));
  const shoulder = bodyX(pelvis, { up: Y, front: Z, rot: [[X, tilt]] }).shoulder('left');
  // Match the knee plane to the shoe under load, releasing the
  // constraint as the extended legs spread to either side.
  const leg = sub(ankle, hip), L = len(leg), axis = nrm(leg);
  const lateral = rotV(X, Y, heading);
  const across = nrm(sub(lateral, mul(axis, dot(axis, lateral))));
  const a = (TH ** 2 - SH ** 2 + L ** 2) / (2 * L);
  const radius = Math.sqrt(TH ** 2 - a ** 2);
  const steer = dot(sub(ankle, add(hip, mul(axis, a))), lateral) / (radius * dot(lateral, across));
  const c = Math.max(-.15, Math.min(.17, steer)) * (1 - w);
  const direction = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c ** 2)));
  const knee = add(add(hip, mul(axis, a)), mul(direction, radius));
  // Reach the arm apex half a frame ahead of the legs, then fold at
  // near-uniform speed with a gentle turn at each end.
  const armPeak = peak - .5;
  const u = Math.max(0, Math.min(1, (i - armPeak) / (land - 1 - armPeak))) - .5;
  const fold = .5 + 1.25 * u - 4 * u ** 5;
  const sweep = (14 + 126 * (win(i, from, armPeak) - fold)) * DEG;
  const finger = nrm([Math.sin(sweep), -Math.cos(sweep), .045]);
  const normal = [-Math.cos(sweep), -Math.sin(sweep), 0];
  const elbow = add(shoulder, [.22 * Math.cos(sweep), .22 * Math.sin(sweep), -1]);
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 173)));
  return { pelvis, tilt, ankle, knee, angle, heading, toe, wrist, finger, normal, elbow };
}

const poses = Array.from({ length: 60 }, (_, i) => sample(i));
const at = t => poses[Math.round(t * 30) % poses.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  const mirror = key => t => {
    const [x, y, z] = at(t)[key];
    return [g * x, y, z];
  };
  feet[side] = {
    mode: 'free', frame: 'world', ankle: mirror('ankle'), pole: mirror('knee'),
    rot: [[X, t => at(t).angle], [Y, t => g * at(t).heading]],
  };
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: mirror('wrist'), pole: mirror('elbow'),
    finger: mirror('finger'), normal: mirror('normal'), elbowTwist: -18 * g,
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { open: t => open(Math.round(t * 30) % 60), hinge: t => at(t).toe });
export default {
  ...source, id: 'h-star-jump-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  stillAt: .8, keyFrames: [.2, 17 / 30, .8, 31 / 30, 1.3],
  camera: { ...source.camera, at: .8 },
  reviewed: false, releaseEligible: false,
};
