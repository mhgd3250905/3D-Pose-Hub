// h-db-curl-lfx3 (legacy-fix r2 batch 3, 2026-11-23, codex/legacy-fix-r2-b3): built on h-db-curl-lfx2.js (unchanged; its 18 deg wrist kept).
// hark-sk 13:07: the hanging dumbbell's plates sat 16.4 mm inside the thigh (lfx1 14.7 mm). Each wrist (chest frame = world axes in this
// action) gets an additive offset along the thigh surface normal at the deepest plate vertex (lfx-b3 plateoff.py on the lfx2 probe:
// L [+18.1, -0.9, -13.0] mm, R [-18.3, -0.6, -12.9] mm for 16.3 mm + 6 mm clearance), scaled up to 24 mm (16.3 + 8) and faded out by
// that hand's curl track (offset x (1 - curlL / curlR)), so the hanging hands carry the bell clear of the thigh and the curl is unchanged
// at the top. Fist, implement, pose, timeline, camera unchanged.
import base from './h-db-curl-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const S = 24 / 22.3, OL = [0.0181 * S, -0.0009 * S, -0.0130 * S], OR = [-0.0183 * S, -0.0006 * S, -0.0129 * S];
const keys = (tr, o) => { const k = base.timeline.tracks[tr].filter((_, i) => i % 3 === 0).map(([t, v]) => [t, o.map(x => x * (1 - v))]);
  k.push([base.timeline.duration, o]); return k; };
export default { ...addHandOffset(addHandOffset(base, 'lfxPlL', 'left', 'wrist', keys('curlL', OL)), 'lfxPlR', 'right', 'wrist', keys('curlR', OR)), id: 'h-db-curl-lfx3', revisionOf: base.id };
