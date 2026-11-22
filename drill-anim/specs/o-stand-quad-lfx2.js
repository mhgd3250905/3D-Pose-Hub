// o-stand-quad-lfx2 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on o-stand-quad-lfx1 (unchanged file).
// Live lfx1 problem (sandbox probe2, V5 + crotchfix r2): the open right hand lay on the outside of the ankle and sank 29 mm into the
// right shin / 13 mm into the shoe; the lifted foot was over-pointed (shin-to-toes 29-44 deg = 46-61 deg plantar flexion).
// hark-sk 2026-11-23 (2b, same direction b as h-half-kneeling-quad-stretch lfx1): rear foot plantar-flexed (heel toward the buttock),
// same-side hand closed round the instep with V5 native v5.grip, wrist neutral / slightly flexed.
// Change (right foot + right hand only; standing leg, pelvis, trunk, left hand on the chair, timing, camera unchanged):
//   - right foot rot about +X fixed at -152 deg (lfx1 -140): shin-to-toes 42-56 deg = 34-48 deg plantar flexion (h-half-kneeling lfx1: 52).
//   - right hand rigid in the right-foot frame: the h-half-kneeling lfx1 left-hand-on-left-instep offsets mirrored to the right side
//     (wrist offset / finger / palm-normal hints, x negated), so the hand wraps the instep the way the accepted hk lfx1 hand does.
//   - v5.grip right, no dumbbell, r 0.036 m (hk lfx1 values, mirrored by the runtime).
import base from './o-stand-quad-lfx1.js';
import { rot } from '../lib/ss-geo.mjs';
const FOOT = -152;
const WF = [-0.11303, -0.06440, 0.09256], FF = [0.13064, 0.93173, -0.33883], NF = [0.53571, -0.35391, -0.76666];
const R = v => rot(v, [1, 0, 0], FOOT), r4 = a => a.map(x => +x.toFixed(5));
const s = structuredClone(base);
s.id = 'o-stand-quad-lfx2'; s.revisionOf = 'o-stand-quad-lfx1';
s.pose.base.feet.right.rot = [[[1, 0, 0], FOOT]];
const A0 = s.pose.base.feet.right.ankle, A1 = s.pose.deltas.open.feet.right.ankle;
const W = A => r4(A.map((x, i) => x + R(WF)[i]));
Object.assign(s.pose.base.hands.right, { wrist: W(A0), finger: r4(R(FF)), normal: r4(R(NF)) });
Object.assign(s.pose.deltas.open.hands.right, { wrist: W(A1), finger: r4(R(FF)), normal: r4(R(NF)) });
const GRIP_R = 0.036;
s.v5 = { ...(s.v5 || {}), grip: { side: 'right', dumbbell: false, r: GRIP_R, cx: -0.075, cy: +(-0.026 - GRIP_R).toFixed(4), xs: -0.085, thumbXs: -0.06, thumbLift: 0.006 } };
export default s;
