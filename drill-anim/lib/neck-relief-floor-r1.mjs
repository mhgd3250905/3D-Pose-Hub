// neck-relief r1 batch 2 (2026-12-01): floor bodies for the lying / kneeling neck specs (t-supine-chin-tuck-head-lift,
// t-supine-head-rotation, t-prone-y-raise, t-quadruped-neck-control). Pure math, no browser. Each body is copied from an existing
// action whose pose has been checked on the V5 body:
//   supine (hook lying)  = h-supine-cactus-chest pelvis / hips / feet, arms of h-bridge-march-r3 (user approved 2026-11-09: straight
//                          on the mat ~20 deg out, palms down, fingers toward the feet, humerus turned 30 deg in). Head -X, face up.
//   prone                = t-prone-t-w pelvis / hips / waist / feet. Head +X, face down, body left -Z.
//   quadruped            = w-bird-dog-r1 start pose (the production recipe's revision: pelvis 0.4495, trunk pitch 7.778 deg; the
//                          original w-bird-dog pose put the V5 knees 45 mm into the floor). Both hands and both knees down; the
//                          right foot is floor-pinned as the mirror of the left. Head +X, face down, body left -Z.
// Head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js), as in drill-anim/lib/neck-relief-r1.mjs.
import { r4 } from './home-anim.mjs';
export { r4 };

const supineHand = side => { const g = side === 'left' ? -1 : 1;
  return { mode: 'floor', at: [0.033, g * 0.348], finger: [1, g * 0.364], poleUp: [0, -1, g * 0.3], upperArmTwist: side === 'left' ? 30 : -30, elbowTwist: 0 }; };
const supineFoot = side => ({ mode: 'floor', at: [0.57, (side === 'left' ? -1 : 1) * 0.11], heading: 90, pitch: 0 });
export const supineBody = () => ({
  pelvis: [0, 0.122, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: supineHand('left'), right: supineHand('right') },
  feet: { left: supineFoot('left'), right: supineFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
});
export const supineQa = { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
  straight: [], allowContact: ['upperArmL|torso', 'upperArmR|torso'] };

export const proneBody = (hands, shoulders = {}) => ({
  pelvis: [-0.45, 0.141, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], 6]] },
  shoulders,
  hands,
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [0.083, 0.093, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [0.09, 0.5, -0.6] },
    right: { mode: 'free', frame: 'hips', ankle: [-0.083, 0.093, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [-0.09, 0.5, -0.6] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
});

const quadHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
export const quadBody = () => ({
  pelvis: [-0.4559, 0.4495, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 7.778]] },
  chest: { waist: [[[0, 0, 1], 0.02]] },
  hands: { right: quadHand(0.19), left: quadHand(-0.19) },
  feet: {
    left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0407, -0.0857] },
    right: { mode: 'floor', at: [-0.868, 0.0775], heading: 90, pitch: 62, pole: [-0.515, 0.0407, 0.0775] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
});
export const quadQa = { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
  straight: [{ j: 'elbow.right', min: 170 }, { j: 'elbow.left', min: 170 }], allowContact: ['thighL|shinL', 'thighR|shinR'] };
export const MAT = { type: 'mat', size: [1.83, 0.61, 0.006] };
