// t-reverse-plank-hold-fingers-out 直腿后撑静态（手指朝外） (reverse plank hold, fingers pointing out to the sides) · fingers-out r1
// (2026-11-26, branch codex/fingers-out-r1; 开哥 19:07 request, approved 19:10 as a NEW variant id - t-reverse-plank-hold is unchanged).
// Standard: tools/fingers-out-r1/standards/t-reverse-plank-hold-fingers-out.md.
// Body = t-reverse-plank-hold.js (imported, file unchanged: erectors-A-r3 body held at the top for the whole 8 s loop, V5 flat palms,
// highlight, camera). The ONLY change: each support hand is turned 90 deg outward about the vertical axis at the wrist, so the
// fingers point to the body's sides instead of toward the feet (left hand -> left = -Z, right hand -> right = +Z; frame: head -X,
// chest up +Y, body left -Z). The floor-hand wrist point ('at') is kept, so the heel of the palm stays just below / slightly behind the
// shoulder; the palm stays flat on the mat (floor-hand contact solve).
import base from './t-reverse-plank-hold.js';
const s = structuredClone(base);
s.id = 't-reverse-plank-hold-fingers-out';
s.name = '直腿后撑静态（反向平板）（手指朝外）';
s.nameEn = 'Reverse Plank Hold (Fingers Out)';
s.pose.base.hands.left.finger = [0, -1];
s.pose.base.hands.right.finger = [0, 1];
export default s;
