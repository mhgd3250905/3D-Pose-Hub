// Keep the original chair, head tuck and 1.5 s up / 2 s hold / 1.5 s down.
import previous, { dOf, hipsAt } from './h-chair-heels-reverse-plank.js';
import { build, DEG, sg } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, add, sub, len, bisect, bodyX, reach, lerp } from './_fb3h-body.mjs';

const leg = reach(TH, SH, 176);
const wristY = .0277;
const topTilt = 86.5;
const hipX = .081543;
const pitch = d => -92 + 8 * d;

// Over this range the same point on the V6 heel supports the foot.
// Rotate around its fixed location, 56 mm in from the front of the seat.
function ankle(d) {
  const r = pitch(d) * DEG;
  return [
    hipX,
    .45036 + .051631 * Math.cos(r) - .050652 * Math.sin(r),
    .92005 + .051631 * Math.sin(r) + .050652 * Math.cos(r),
  ];
}

function offsets(tilt) {
  const body = bodyX([0, 0, 0], hipsAt(tilt));
  const hip = body.hip('left'), shoulder = body.shoulder('left');
  return { hip, shoulder, trunk: sub(shoulder, hip) };
}

// Set the wrist below the shoulder in the high plank. The upper body
// follows the small slope from the raised shoulders to the heels.
const top = offsets(topTilt);
const hipY = wristY + reach(UA, FA, 175) - top.trunk[1];
const high = Math.asin((ankle(1)[1] - hipY) / leg);
const low = Math.asin((ankle(0)[1] - .112) / leg);
const wristZ = ankle(1)[2] - leg * Math.cos(high) + top.trunk[2];
const wrist = [top.shoulder[0], wristY, wristZ];

// Bend the elbows back as the hips descend. This keeps the palms flat
// with the fingers toward the chair, without forcing the wrists back.
const cache = new Map();
function pose(t) {
  const d = dOf(t);
  if (cache.has(d)) return cache.get(d);
  const phi = lerp(low, high, d), a = ankle(d);
  const hip = add(a, [0, -leg * Math.sin(phi), -leg * Math.cos(phi)]);
  const arm = reach(UA, FA, lerp(122, 175, d));
  const tilt = bisect(r => len(sub(add(hip, offsets(r).trunk), wrist)) - arm, 30, 95);
  const state = { a, pelvis: sub(hip, offsets(tilt).hip), hips: hipsAt(tilt) };
  cache.set(d, state);
  return state;
}

function hand(side) {
  const sign = sg(side);
  const x = sign * wrist[0];
  const angle = (sign > 0 ? 1.35 : .9) * DEG;
  return {
    mode: 'free', frame: 'world', relax: 0, wrist: [x, wristY, wristZ],
    finger: [0, Math.sin(angle), Math.cos(angle)], normal: [0, -1, 0],
    pole: [x, .26, wristZ - .4], upperArmTwist: sign * 16, elbowTwist: sign * 49,
  };
}
function foot(side) {
  const x = sg(side) * hipX;
  return {
    mode: 'free', frame: 'world', ankle: t => [x, pose(t).a[1], pose(t).a[2]],
    rot: [[[1, 0, 0], t => pitch(dOf(t))]], pole: [x, 1, .48],
  };
}

const g = build(6, {
  pelvis: t => pose(t).pelvis,
  hips: { up: t => pose(t).hips.up, front: t => pose(t).hips.front },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: dOf });

export default {
  ...previous, id: 'h-chair-heels-reverse-plank-r2', revisionOf: previous.id,
  alignBendPlanes: true, timeline: { duration: 6, tracks: g.tracks },
  pose: { base: g.base, deltas: g.deltas }, reviewed: false, releaseEligible: false,
};
