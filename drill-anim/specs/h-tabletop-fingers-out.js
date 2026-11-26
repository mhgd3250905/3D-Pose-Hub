// h-tabletop-fingers-out 桌面式后撑抬髋（手指朝外） (reverse tabletop bridge, fingers pointing out to the sides) · fingers-out r1
// (2026-11-26, branch codex/fingers-out-r1; 开哥 19:07 request, approved 19:10 as a NEW variant id - h-tabletop is unchanged).
// Standard: tools/fingers-out-r1/standards/h-tabletop-fingers-out.md.
// Body = h-tabletop-r4.js (imported, file unchanged = the production h-tabletop: wrist points, poles, arm rolls, timeline, highlight,
// camera). The ONLY change: each support hand is turned 90 deg outward about the vertical axis at the wrist, so the fingers point to
// the body's sides instead of toward the feet (left hand -> left = -Z, right hand -> right = +Z; frame: head -X, chest up +Y,
// body left -Z). The floor-hand wrist point ('at') is kept, so the heel of the palm stays just below / slightly behind the shoulder;
// the palm stays flat on the mat (floor-hand contact solve).
import base from './h-tabletop-r4.js';
const s = structuredClone(base);
s.id = 'h-tabletop-fingers-out';
s.name = '桌面式后撑抬髋（手指朝外）';
s.nameEn = 'Reverse Tabletop Bridge (Fingers Out)';
s.pose.base.hands.left.finger = [0, -1];
s.pose.base.hands.right.finger = [0, 1];
export default s;
