// vid-d-baby-freeze-v7 Breaking crossed-knee baby freeze, folded waist, left thigh front to the camera（右侧着地，右手主撑，腰部内折，右膝搭左肘外后侧，
// 左腿屈髋，大腿前侧正对正面机位，屈膝把小腿和脚收到大腿后面）(video clip library r7 v7, 2026-12-02; tools/vid-library-r7). A STATIC still for the video
// library (not a training action, not in any App / pack); one pose held for the whole 1 s loop, rendered from two cameras (q34 / side) plus
// the front check view.
// Seventh version after vid-d-baby-freeze.js (v1), -open.js (v2), -cross.js / -cross-alt.js (v3), -v4.js, -v5.js, -v6.js; all unchanged.
// 开哥 2026-12-02 on v6: "修改的方向是对的 不过还要调整一下 这么说 左腿在这个姿态下，大腿前侧正对镜头，小腿几乎被大腿挡住 （从正面视角来看的话）".
//   Kept from v6 exactly (same knobs, same makePose / makeSpec, imported from -v6.js -> -v5.js): support, waist fold, head, wrists, both
//   arms, right leg (knee on the back / outside of the left elbow, foot), left foot hooked (PF_L 10), cameras, framing, switches, QA block.
//   Changed: only LEG_L. v6 pointed the left thigh AT the cameras (thigh . side camera cos 0.91, shank straight up). v7 lays the thigh
//   across the front view (thigh axis about perpendicular to the view, its anterior surface facing the camera) and bends the knee away
//   from the camera, so the shank and foot sit behind the thigh. The front view = the camera looking at the pelvis front from above the
//   floor: dir (0.388, 0.02, 0.921) (pelvis front axis (0.21, -0.85, 0.49) with its downward part dropped, at the side camera's 0.02
//   elevation; 23 deg from the side camera). The leg plane was solved for the bisector of front and side (0.196, 0.02, 0.98) so it reads
//   the same in both. Because the belly faces the floor here, a thigh lying across any camera above the floor and still flexed has to go
//   along the body toward the feet (low flexion, some adduction), and the knee bend must point away from the camera: that needs ~60 deg
//   of hip external rotation (a smaller rotation lifts the hooked foot above the thigh). See tools/vid-library-r7/SELFCHECK-R7-V7.md.
// Spec parameterisation of LEG_L (see -v5.js legRest): [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation
// (+ = internal)] deg; anatomical angles as rendered are in SELFCHECK-R7-V7.md. Picked by tools/vid-library-r7/design-v7.py.
import { BF as BF_V6, makeSpec, makePose } from './vid-d-baby-freeze-v6.js';

export const DUR = 1;
export const BF = /*KNOBS*/{
  ...BF_V6,
  LEG_L: [27, 120, 24, -54],                // v6: [40, 95, -70, -20] (thigh toward the cameras, shank up); knee 120 = 60 deg included
}/*KNOBS*/;
export { makeSpec, makePose };
export const geo = (K = BF) => makePose(K).G;

export default makeSpec(BF, { id: 'vid-d-baby-freeze-v7', name: 'Breaking 定格：crossed-knee baby freeze 折腰版 v7（右侧着地，腰部内折，右膝搭左肘，左大腿前侧正对正面机位，小腿收在大腿后）', nameEn: 'Breaking freeze: crossed-knee baby freeze, folded waist v7 (right side down, waist crunched toward the right knee, right knee on the left elbow, left thigh front facing the front camera, shin and foot tucked behind the thigh)' });
