// vid-d-baby-freeze-cross-alt Breaking crossed-knee baby freeze, alternate left leg (video clip library r7, 2026-12-02; tools/vid-library-r7).
// Identical to drill-anim/specs/vid-d-baby-freeze-cross.js (same upper body, same right knee on the back / outside of the LEFT elbow)
// except the free (upper, left) leg: extended and open instead of bent and stacked -- hip ~10 deg flexed and abducted, knee ~170 deg,
// the leg reaching up / back over the hips (a long diagonal line in both cameras). See tools/vid-library-r7/SELFCHECK-R7-CROSS.md.
import { BF, makeSpec } from './vid-d-baby-freeze-cross.js';

export const BF_ALT = { ...BF, LEG_L: [10, 10, -35, 0] };   // [hip flexion, knee flexion, hip adduction (- = abduction), hip rotation] deg

export default makeSpec(BF_ALT, { id: 'vid-d-baby-freeze-cross-alt', name: 'Breaking 定格：crossed-knee baby freeze（右侧着地，右膝搭左肘，左腿伸直打开）', nameEn: 'Breaking freeze: crossed-knee baby freeze (right side down, right knee on the left elbow, left leg extended open)' });
