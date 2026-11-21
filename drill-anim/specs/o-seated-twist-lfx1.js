// o-seated-twist-lfx1 (legacy-fix r1 batch 5t, 2026-11-22, codex/legacy-fix-r1): built on o-seated-twist-sc1 (unchanged file).
// Wrist screen b5 (TRIAGE-b5.md): while the trunk turns right the right hand "held the backrest" by its palm point (palmAt) with the
// fingers aimed back and the elbow pole up and behind ([-0.7, 1.0, -0.5]); the elbow rose 14 cm above the shoulder and the hand folded
// back onto the forearm: wrist extension 172-176 deg, deviation -51..-54 deg (f100-f114), palm 12-16 mm off / into the backrest edge.
// hark-sk 2026-11-22: place the right hand by its wrist point, not palmAt (re-set the hold on the backrest if needed); wrist <= 25 deg,
// hand on the backrest 0-5 mm, no penetration, the elbow must not flip front / back.
// Change (right hand only; left hand, legs, trunk twist, timing, camera and the chair unchanged):
//   - palmAt removed from the right hand everywhere; it is placed by its wrist. Rest wrist = the solved sc1 rest wrist (the thigh pose
//     is unchanged), the 'clearance' detour keeps its -8 cm sidestep and lifts the wrist 6 cm (placed by the wrist, the turning
//     hand otherwise swept its fingers 12 mm into the right thigh at f30), and the sc1 offset tracks scR0..2 now add to the wrist.
//   - the hold is re-set: palm flat on the OUTER SIDE of the backrest's right edge, low (palm centre ~0.63 m, fingers down), the arm
//     hanging back with the elbow bent out and back (pole [-0.7, 0.3, -0.5]; elbow 7 cm below the shoulder, 12 cm behind it). The old
//     hold (top corner, behind the shoulder) cannot be reached with a straight wrist without the elbow going above the shoulder or
//     forward of it (b5t sandbox scan of wrist point x elbow pole with the backrest box clearance).
//   - the right-hand target rides a new track reachR (0 -> 1 over 0.6-2.2 s, held to 5.6 s, back by 7.0 s) instead of 'open', so the
//     hand stays put on the chair while the trunk keeps turning (open 0.85 -> 1 -> 0.85).
//   - hand: palm normal ~+X onto the side face, fingers down along the forearm, flexed 6.5 deg (5 deg left the wrist at 25.1 deg at f66 / f168).
// Measured on V5 (audit-cf2 r2 + sandbox pair / backrest-box measure, stride 6, whole clip): right wrist extension 4-22 deg (sc1
// -179..177), deviation -37..6 (rest pose unchanged, sc1 -54..-14); hand to backrest 4.3 mm over the whole hold f66-f168 (sc1 -2.6..16 mm),
// forearm >= 21 mm and upper arm >= 8 mm from it; elbow 64-252 mm below the shoulder (sc1 up to 137 mm above), elbow bend direction
// stays behind the shoulder-wrist line on every frame (no front / back flip); hand never crosses the thighs (>= 7.8 mm in the sweep);
// analyze: no findings (same as sc1). Try a (hold behind the shoulder, elbow forward): wrist 19-38 deg, hand 12-20 mm into the backrest.
import base from './o-seated-twist-sc1.js';
const s = structuredClone(base);
s.id = 'o-seated-twist-lfx1'; s.revisionOf = 'o-seated-twist-sc1';
const R = s.pose.base.hands.right, D = s.pose.deltas;
const W0 = [-0.11, 0.6257, 0.1806];                     // sc1 rest palm target solved to its wrist (thigh pose unchanged)
delete R.palmAt; R.wrist = W0;
D.clearance = { ...D.clearance, hands: { ...D.clearance.hands, right: { wrist: [W0[0] - 0.08, W0[1] + 0.06, W0[2]] } } };
D.open = { ...D.open, hands: { left: D.open.hands.left } };
s.timeline.tracks = { ...s.timeline.tracks, reachR: [[0, 0], [0.6, 0], [2.2, 1], [5.6, 1], [7.0, 0]] };
D.reachR = { hands: { right: { wrist: [-0.2592, 0.70, -0.23], finger: [0.1132, -0.9883, 0.1023], normal: [0.9936, 0.1126, -0.0117], pole: [-0.7, 0.3, -0.5] } } };
for (let k = 0; k < 3; k++) { const leaf = []; for (let j = 0; j < k; j++) leaf.push({}); leaf.push(W0[k] + 1); D['scR' + k] = { hands: { right: { wrist: leaf } } }; }
export default s;
