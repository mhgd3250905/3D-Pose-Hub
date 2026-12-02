// vid-d-bboy-tripod Breaking tripod freeze, tucked legs（三角支撑 收腿 tripod：头顶前额发际线区域 + 双掌三点着地，双膝搭在上臂肘上方的后外侧，
// 臀部高叠在三角上方，双脚离地、脚尖绷）(video clip library r7, Breaking popular-science static pose No.2, 2026-12-02; tools/vid-library-r7).
// A STATIC still for the video library (not a training action, not in any App / pack); one pose held for the whole 1 s loop, rendered from
// the q34 / side cameras of the baby freeze v7 (same view radius 1.01155 m).
// Maths: makePose / makeSpec imported from vid-d-baby-freeze-v5.js (unchanged; it is a general pelvis + hub lumbar / waist + hands-by-wrist
// + legs-by-angles + v5r2 head parameterisation). Only the knobs differ; this file overrides the QA / highlight / camera-fit metadata.
// World: floor y = 0, no mat. The body is inverted (pelvis up-axis toward the floor), turned YAW 180 so the body front, the face and the
// hands face -X; body left = -Z (side camera at +Z sees the right side; q34 sees the front / face / knee-on-arm from above-left).
// Symmetric about z = 0. Knobs solved offline by tools/vid-library-r7/vid-d-bboy-tripod-design.py (+ 3 sandbox probe rounds for the
// knee / shank); numbers in tools/vid-library-r7/vid-d-bboy-tripod-SELFCHECK.md.
import { makeSpec, makePose } from './vid-d-baby-freeze-v5.js';
import { BF as BF_V3 } from './vid-d-baby-freeze-cross.js';

export const DUR = 1;
export const BF = /*KNOBS*/{
  ...BF_V3,
  // pelvis: prone basis, no roll, head end tipped PITCH down, turned 180 about +Y (front -> -X)
  ROLL: 0, PITCH: 32.9181, YAW: 180,
  P: [-0.20478, 0.68783, 0.0],
  // spine: hub lumbar segment straight; the upper body flexed 56.2 deg (rounded back / pike) at the hub waist about the body's left axis
  // (world -Z); the V5 runtime fitSpine spreads it over its spine joints (sandbox: split a 1 / b 0.906)
  LUMBAR: [[1, 0, 0], 0],
  THORAX: [[0, 0, -1], 56.1617],
  // hands: wrists at x -0.27, z +-0.165 (palm contact centroids 0.45 m apart), fingers forward (-X, away from the head) turned 15 deg
  // out, palms flat; the elbows sit 14 deg beyond the wrists (forearm 14 deg off vertical, elbow over the knuckles) so the model's short forearm still gives a ~96 deg elbow
  RH: [-0.27, 0.165], LH: [-0.27, -0.165], WY: [0.029, 0.029],
  FIN_R: [-0.9659, 0.2588], FIN_L: [-0.9659, -0.2588],
  // elbow poles: behind (-X of) each elbow so the elbows point back (away from the head); right = pelvis rest frame, left = offset from LS
  ELB: [-0.185, 0.9993, 0.5062], LPOLE: [-0.3581, -0.0898, 0.0029],
  // legs [hip flexion, knee flexion, adduction, rotation] (spec parameterisation, see -v5.js legRest): knee on the upper arm just above the
  // elbow (back / outside; knee target 68 / 50 mm up / out from the arm axis, 20 % of the way elbow -> shoulder), knee 50 deg included,
  // shank folded back toward the head side and out past the back, feet off the floor, toes pointed (PF 40)
  LEG_R: [119.961, 130, 40.993, -158], LEG_L: [119.961, 130, 40.993, -158],
  PF: 40, PF_L: 40,
  HEAD: [-43.7784, 0, 0],                  // v5r2 head: neck extended (face toward the hands), contact between crown and hairline
}/*KNOBS*/;
export { makePose };
export const geo = (K = BF) => makePose(K).G;
export function makeTripodSpec(K, meta) {
  const s = makeSpec(K, meta);
  return {
    ...s,
    qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
      allowContact: ['torso|thighR', 'torso|thighL', 'thighR|upperArmR', 'thighL|upperArmL', 'shinR|upperArmR', 'shinL|upperArmL'] },
  };
}

export default makeTripodSpec(BF, { id: 'vid-d-bboy-tripod', name: 'Breaking 定格：三角支撑 tripod freeze（收腿，头 + 双掌三点着地，双膝搭肘上方）', nameEn: 'Breaking freeze: tripod freeze, tucked (head and both palms on the floor, knees resting on the upper arms just above the elbows, feet off the floor)' });
