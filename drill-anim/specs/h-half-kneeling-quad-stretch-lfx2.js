// h-half-kneeling-quad-stretch-lfx2 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on h-half-kneeling-quad-stretch-lfx1.js
// (unchanged file; the left hand that holds the rear foot, its v5.grip and every left-hand track stay exactly as lfx1).
// Audit r2: the right hand that rests on the hip ('扶胯') stayed 31 mm off the body (median, nearest 29). Cause: its hub touch solve
// (hands.right.touch = { solve: 'bisect', clear: 0.0338 }) parks the wrist so the hand rests 33.8 mm above the surface. Change: clear
// 0.0338 -> CLEAR (the same bisect solve along the surface normal, only the rest distance), so the palm lands on the hip.
import base from './h-half-kneeling-quad-stretch-lfx1.js';
const CLEAR = 0.008;
const R = base.pose.base.hands.right;
export default { ...base, id: 'h-half-kneeling-quad-stretch-lfx2', revisionOf: 'h-half-kneeling-quad-stretch-lfx1',
  pose: { ...base.pose, base: { ...base.pose.base, hands: { ...base.pose.base.hands, right: { ...R, touch: { ...R.touch, clear: CLEAR } } } } } };
