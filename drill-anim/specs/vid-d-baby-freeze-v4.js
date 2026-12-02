// vid-d-baby-freeze-v4 Breaking crossed-knee baby freeze, hips high（右侧着地，右手主撑，右膝搭左肘外后侧，臀部高叠在手 / 头上方，左腿伸直高举）
// (video clip library r7 v4, 2026-12-02; tools/vid-library-r7). A STATIC still for the video library (not a training action, not in any
// App / pack); one pose held for the whole 1 s loop, rendered from two cameras (q34 / side). Fourth version after vid-d-baby-freeze.js
// (v1), -open.js (v2), -cross.js / -cross-alt.js (v3); all unchanged. 开哥 2026-12-02 sent reference photo 1: keep v3's support set-up,
// but hips higher (stacked over the hands and head), the free leg long and high, the bent leg's foot folded back near the hips.
//   Kept from v3: right hand the main support, right elbow driven into the right flank, right temple on the floor, both palms flat with
//   the wrists ~90 deg extended, right knee resting on the back / outside of the LEFT elbow; same makePose / makeSpec (imported from
//   vid-d-baby-freeze-cross.js, so the maths, switches and QA block are v3's byte for byte); only the knobs differ.
//   Trunk: pelvis tipped head-down 65.2 deg (v3 22.7) and rolled 45 deg (v3 55), waist nearly straight (FLEX -7.6, LAT -10.8; v3 21.5 /
//   20.5): the hips sit over the hands / head instead of out behind a near-horizontal trunk. Right-elbow contact (ELB) moved up the flank
//   to the waist / lowest ribs (with the trunk this steep the elbow, a forearm above the wrist, meets the side there).
//   Left arm: wrist [-0.2, 0.0] (v3 [-0.22, 0.08]), elbow pole re-chosen for the most thigh-to-trunk clearance, fingers turned so the
//   forearm twist stays ~0. Right leg: knee on the left elbow (knee joint 78.5 mm from the elbow joint = mesh contact ~0 mm for this
//   knee orientation), knee 50 deg included, hip rotated 25 deg (spec parameter -25) so the shin folds back up and the foot sits at hip
//   height beside the hips. Left leg: knee ~170 deg, hip line solved to 65 deg from the floor in the side view, foot ~1.37 m up.
// Knobs solved offline by tools/vid-library-r7/design-v4.py. See tools/vid-library-r7/SELFCHECK-R7-V4.md.
import { BF, makeSpec } from './vid-d-baby-freeze-cross.js';

export const BF_V4 = /*KNOBS*/{
  ...BF,
  ROLL: 45, PITCH: 65.234, FLEX: -7.578, LAT: -10.835,
  P: [-0.0598, 0.5548, -0.1486],            // pelvis joint (world)
  ELB: [-0.1282, 1.2105, 0.1344],           // right elbow joint target, pelvis rest frame (v3 [-0.151, 1.05, 0.16])
  LH: [-0.2, 0.0],                          // left wrist on the floor (x, z)
  FIN_L: [-0.225, 0.9743],                  // left fingers (v3 [-0.682, 0.7313] turned 30 deg: forearm twist -1.5 deg)
  LPOLE: [0.7903, 0.5644, 0.2386],          // left elbow pole (world offset from the left shoulder)
  // legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation (- = external)] deg, spec parameterisation
  LEG_R: [148.42, 130, -22.71, -25], LEG_L: [5.21, 10, 0.17, 0],
  HEAD: [2.7324, -44.4648, 5.8727],         // v5r2 head (right temple on the floor)
}/*KNOBS*/;

export default makeSpec(BF_V4, { id: 'vid-d-baby-freeze-v4', name: 'Breaking 定格：crossed-knee baby freeze 高臀版（右侧着地，右膝搭左肘，左腿伸直高举）', nameEn: 'Breaking freeze: crossed-knee baby freeze, hips high (right side down, right knee on the left elbow, left leg extended high)' });
