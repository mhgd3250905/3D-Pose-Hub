// h-db-bent-over-row 双哑铃俯身划船 · r14 retry (qua, 2026-12-06, branch qua/fitness-r14). Spec file h-db-bent-over-row-r2.js, action id
// unchanged: drill-anim/specs/h-db-bent-over-row.js (fitness-b8, skipped at V5 elbow pinch 0.752) stays byte-identical because
// h-band-bent-over-row imports it and its recipe pins it (r2DepsSha256Lf).
// Body, legs, arm path, dumbbells and camera are the b8 ones (imported); this file only picks the CAL for the retry:
//   round 1: ETW 1 = the hub elbowTwist forearm-roll compensation already written into h-db-bent-over-row.js (as h-band-bent-over-row,
//            which reads V5 elbow pinch 0.809 with it), b8 round-3 palm (SUP -50) and wrist target kept.
//   round 3: ETW 1 + upper-arm roll bump UAT 15 deg (left +, right -) at flex 15-65: pit went the wrong way (-7 deg), pinch 0.806.
//   Skipped after 3 rounds; the file is left at round 1 (0.809). Untried: the opposite UAT sign (pit up instead of down).
//   round 2: ETW 1.3 (round 1 = ETW 1: V5 pinch 0.809 right / 0.819 left at elbow 140 deg, twist ~0, pit 6-8 deg; try ~10 deg over-roll there): twist went to -10 deg, pinch 0.807 (no gain).
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import base, { CAL, rOf, bodyBase, V5GRIP, CAMERA, H0, armRow, elbowFlex } from './h-db-bent-over-row.js';

const DUR = 10;
export const CALR = { ...CAL, ETW: 1, UAT: 0 };   // kept at round 1 (best of 3); UAT 15 was round 3
// round 3: ETW back to 1 plus an upper-arm roll (hub upperArmTwist) that peaks where the pinch dips (flex ~40 deg = elbow 140) and is
// zero with the arm hanging (flex < 15) and at the top (flex > 65): raises the elbow pit there (round 1: pit 6-8 deg at 140-160 deg).
const bump = f => (f <= 15 || f >= 65) ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * (f - 15) / 50);
const desc = bodyBase(rOf, CALR);
for (const [s, g] of [['left', 1], ['right', -1]]) desc.hands[s] = { ...desc.hands[s], upperArmTwist: t => +(g * CALR.UAT * bump(elbowFlex(rOf(t), s, CALR))).toFixed(3) };
const P = build(DUR, desc, { pull: rOf });
export const probe = { rOf, H0, arm: (r, s) => armRow(r, s, CALR) };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CALR.CX : CALR.CX, CALR.CY, CALR.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  ...base,
  sourceBatch: 'fitness-r14',
  v5: V5GRIP,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  camera: CAMERA,
  props: [dbProp('right'), dbProp('left')],
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
