// erectors-B-lfx2 (legacy-fix r1 batch 5t, 2026-11-22, codex/legacy-fix-r1): built on erectors-B-lfx1 (unchanged file).
// 开哥 (b5b sample review): the body faces the floor but both elbows stuck up behind the back toward the ceiling (lfx1 elbow pole
// poleUp [+-0.8, 1.35, -1.6] = behind the chest): upper arm 77 deg off the shoulder line, 66 deg toward the back, elbow joint 137 mm
// above the upper-back plane. Required: hands still on the back of the head (fingertips 1-5 mm off the scalp, no penetration, wrist
// extension <= 25 deg); elbows open to the sides, roughly in the plane of the ears, elbow tips pointing out (a little toward the
// floor allowed); never above the back plane or round behind/above the head; back-extension range, legs, ball and wall unchanged.
// Change (arms only, chest frame, both sides mirrored; still constant over the clip, the arms ride with the chest):
//   elbow pole poleUp [+-1.0, 1.5, 0.25] = out to the side at ear height, slightly toward the front (= the floor when prone);
//   wrist [+-0.1721, 1.5491, -0.0688] = just behind the ear (lfx1 [+-0.14, 1.56, -0.05]; try b at -0.0707 left 4.7 / 6.0 mm); the hand continues the forearm in its
//   natural roll (palm toward the back of the head, fingers toward the midline) flexed 18 deg so the fingertips meet the head;
//   touch keeps clear 2 mm but pull 0 (the hub-hand pull-in sank the V5 fingers 29 mm into the head on the first try: try a).
// Measured on V5 (audit-cf2 r2 + sandbox pair / back-plane measure, stride 10, whole clip): upper arm 40 deg off the shoulder line
// (40 deg toward the head, 4 deg toward the floor; the forearm 0.228 m from an elbow out at the side cannot reach behind the ear with
// a flatter upper arm on this body), elbow joint 114 mm / elbow skin 52 mm BELOW the back plane, hand-to-head nearest mesh
// distance 2.8 / 4.1 mm (left / right, no crossing), elbows > 20 mm from the head and >= 352 mm from the ball, wrist flexion 18 deg (extension -18), deviation 9 deg; analyze: no findings.
import base from './erectors-B-lfx1.js';
const s = structuredClone(base);
s.id = 'erectors-B-lfx2'; s.revisionOf = 'erectors-B-lfx1';
const W = [0.1721, 1.5491, -0.0688], P = [1.0, 1.5, 0.25];
const L = { finger: [-0.9392, 0.3173, -0.1311], normal: [-0.025, 0.3176, 0.9479] };
const mir = v => [-v[0], v[1], v[2]];
const T = { clear: 0.002, pull: 0 };
Object.assign(s.pose.base.hands.left, { wrist: W, poleUp: P, ...L, touch: T });
Object.assign(s.pose.base.hands.right, { wrist: mir(W), poleUp: mir(P), finger: mir(L.finger), normal: mir(L.normal), touch: { ...T } });
export default s;
