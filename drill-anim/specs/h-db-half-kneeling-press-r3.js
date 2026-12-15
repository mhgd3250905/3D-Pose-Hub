// Keep the two hips fixed over the same legs, but stack torso and pelvis.
// The opposing hip and waist pitches triggered V5 spine fitting every
// frame, leaving a 1.05 mm upper spine offset across the loop boundary.
import previous from './h-db-half-kneeling-press-r2.js';
import { bodyX, add, sub } from './_fb3h-body.mjs';

const spec = structuredClone(previous);
spec.id = 'h-db-half-kneeling-press-r3';
const base = spec.pose.base;
const old = previous.pose.base;
const before = bodyX(old.pelvis, old.hips, old.chest.waist);
base.hips.rot[0][1] = 0;
base.chest.waist[0][1] = 0;
const origin = bodyX([0, 0, 0], base.hips, base.chest.waist);
base.pelvis = sub(before.hip('right'), origin.hip('right'));
const after = bodyX(base.pelvis, base.hips, base.chest.waist);
const shift = sub(after.shoulder('left'), before.shoulder('left'));
for (const key of ['wrist', 'pole']) base.hands.left[key] = add(base.hands.left[key], shift);
export default spec;
