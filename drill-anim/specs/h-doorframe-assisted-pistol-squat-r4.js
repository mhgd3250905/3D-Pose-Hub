// The r3 supporting knee still had 34 degrees of flexion after standing back up.
// Level and lift the pelvis at the top. Keep the door grip within reach by leaning
// the chest a little toward the jamb. Leave the planted foot and bottom pose intact.
import original from './h-doorframe-assisted-pistol-squat-r3.js';

const spec = structuredClone(original);
spec.id = 'h-doorframe-assisted-pistol-squat-r4';
const { squat, k1: height, k4: roll, k6: lean, k13: ankleX, k14: ankleZ, k15: pitch } = spec.timeline.tracks;
const d = spec.pose.deltas;
if (d.k1?.pelvis?.[1] !== 1 || d.k4?.hips?.rot?.[1]?.[1] !== 1 ||
    d.k6?.chest?.waist?.[1]?.[1] !== 1 || d.k13?.feet?.left?.at?.[0] !== 1 ||
    d.k14?.feet?.left?.at?.[1] !== 1 || d.k15?.feet?.left?.pitch !== 1) {
  throw new Error('Expected the r3 pistol squat tracks');
}
for (const [i, [, depth]] of squat.entries()) {
  // r3 pitch = -11 * airborne - 32 * depth, in degrees.
  const airborne = Math.min(1, Math.max(0, (-pitch[i][1] - 32 * depth) / 11));
  const top = 1 - depth;
  height[i][1] += 0.030 * top ** 2;
  roll[i][1] -= 3 * top ** 2;
  lean[i][1] += 6 * top ** 2;

  // Narrow the two-foot stance to 162 mm. The lifted leg can now reach forward
  // without overextending at the higher hip. Ease its exit and return on an arc.
  ankleX[i][1] -= 0.069 * (1 - airborne);
  ankleZ[i][1] += airborne * (0.120 * (1 - airborne) - 0.031 * top ** 5);
}
export default spec;
