// Chair-supported sissy squat. The toe pads and the left palm are planted.
// Solve the entire lower chain from the ankle on each sample.
import original from './h-chair-sissy-squat.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { TH, SH, REST, add, sub, restToWorld } from './_fb4a-body.mjs';
import { SHAPES } from '../lib/flare2-r3.mjs';

const x = [1, 0, 0], y = [0, 1, 0];
const motion = original.timeline.tracks.sissy;
const back = original.props[0];
// The panel top lies below the two posts. Match the visible padded panel
// in props-chair.js and the measured offset of the open palm.
const top = back.height + .93 * back.back;
const palmZ = back.at[2] - back.depth / 2 + .027;
const shoulder = sub(REST.shoulder('left'), REST.hip('left'));
const angleOffset = Math.atan2(shoulder[2], shoulder[1]) / DEG;

function sample(u) {
  const pitch = 32 * u, a = pitch * DEG;
  const h = .0202 + .0640207653 * Math.cos(a) + .1457756 * Math.sin(a) + .00065 * pitch / 30;
  const z = .1457756 * (1 - Math.cos(a)) + .0640207653 * Math.sin(a) + .00117 * pitch / 30;
  const shin = (3 + 51 * u) * DEG;
  const thigh = -2 - 31 * u, tilt = thigh - angleOffset;
  const hips = { up: y, front: [0, 0, 1], rot: [[x, tilt]] };
  const hx = REST.hip('left')[0];
  const knee = [hx, h + SH * Math.cos(shin), z + SH * Math.sin(shin)];
  const hip = add(knee, [0, TH * Math.cos(thigh * DEG), TH * Math.sin(thigh * DEG)]);
  const pelvis = sub(hip, restToWorld(hips, sub(REST.hip('left'), REST.pelvis)));
  return { pitch, h, z, pelvis, tilt };
}

const cycle = motion.map(([, u]) => sample(u));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = side => {
  const width = REST.hip(side)[0];
  return {
    mode: 'free', frame: 'world', pole: [width, .45, 1.2],
    ankle: t => [width, at(t).h, at(t).z], rot: [[x, t => at(t).pitch]],
  };
};
const base = original.pose.base;
const g = build(6, {
  ...base, pelvis: t => at(t).pelvis,
  hips: { up: y, front: [0, 0, 1], rot: [[x, t => at(t).tilt]] },
  hands: {
    left: { ...base.hands.left, palmAt: [.46, top + .00335, palmZ + .003] },
    right: { ...base.hands.right, normal: [1, 0, 0] },
  },
  feet: { left: foot('left'), right: foot('right') },
}, { sissy: motion, hinge: t => -at(t).pitch });
// Retain the original right-arm counterbalance tracks.
for (const [key, delta] of Object.entries(original.pose.deltas)) {
  if (!delta.hands?.right) continue;
  const dest = 'arm_' + key;
  g.deltas[dest] = delta;
  g.tracks[dest] = original.timeline.tracks[key];
}
const v5r2 = structuredClone(original.v5r2);
v5r2.hands.left = v5r2.hands.left.map(() => SHAPES.flat);
export default {
  ...original, id: 'h-chair-sissy-squat-r2', revisionOf: original.id, breath: 0,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v5r2, v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
