// vid-d-baby-freeze-v6 Breaking crossed-knee baby freeze, folded waist, left leg forward（右侧着地，右手主撑，腰部内折，右膝搭左肘外后侧，
// 左腿屈髋朝身体前侧 / 镜头方向、屈膝、小腿上勾）(video clip library r7 v6, 2026-12-02; tools/vid-library-r7). A STATIC still for the video
// library (not a training action, not in any App / pack); one pose held for the whole 1 s loop, rendered from two cameras (q34 / side).
// Sixth version after vid-d-baby-freeze.js (v1), -open.js (v2), -cross.js / -cross-alt.js (v3), -v4.js (v4), -v5.js (v5); all unchanged.
// 开哥 2026-12-02 on v5: "右脚对了 左脚的姿态折角是对的 但是 大腿的朝向错了 应该整个左腿朝向镜头这个方向 这样才符合身体结构和动作".
//   Kept from v5 exactly (same knobs, same makePose / makeSpec imported from -v5.js): support, waist fold (flex 20 / right side-bend 25 /
//   twist 15), head, wrists, both arms, right leg (knee on the back / outside of the left elbow, foot), left knee 95 deg flexion (85 deg
//   included), left foot hooked (PF_L 10), cameras, framing, switches, QA block.
//   Changed: only LEG_L. v5 had the left hip EXTENDED 30 / abducted 45 (thigh up and behind the body); v6 FLEXES it: the thigh goes to
//   the body's front (belly side), which in this inverted, right-side-down freeze points toward the q34 / side cameras, and out
//   (abducted), the knee bent and the shank hooked up. Hip rotation -20 (spec sense: external) keeps the left thigh root off the right
//   thigh (crotch) and lets the thigh read beside the torso in the reference-view comparison.
// Spec parameterisation of LEG_L (see -v5.js legRest): [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation
// (+ = internal)] deg; anatomical angles as rendered are in tools/vid-library-r7/SELFCHECK-R7-V6.md. Picked by tools/vid-library-r7/design-v6.py.
import { BF as BF_V5, makeSpec, makePose } from './vid-d-baby-freeze-v5.js';

export const DUR = 1;
export const BF = /*KNOBS*/{
  ...BF_V5,
  LEG_L: [40, 95, -70, -20],                // v5: [-30, 95, -45, 30] (hip extended / abducted, thigh up and behind)
}/*KNOBS*/;
export { makeSpec, makePose };
export const geo = (K = BF) => makePose(K).G;

export default makeSpec(BF, { id: 'vid-d-baby-freeze-v6', name: 'Breaking 定格：crossed-knee baby freeze 折腰版 v6（右侧着地，腰部内折，右膝搭左肘，左腿屈髋朝前、屈膝上勾）', nameEn: 'Breaking freeze: crossed-knee baby freeze, folded waist v6 (right side down, waist crunched toward the right knee, right knee on the left elbow, left hip flexed toward the body front / camera, knee bent, shin hooked up)' });
