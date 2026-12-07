// t-supported-db-wrist-lever-low 单头哑铃前压（下半段） (Supported Single-Head Dumbbell Wrist Lever, Low Range) · wrist-db r2 (2026-12-03, sandbox draft).
// Seated, right forearm on a stool sloping 17° down to the front, wrist past its edge, thumb up, handle 30° diagonal in the fist: from the
// handle level and pointing forward the head presses on forward and down to ~17° below level (ulnar 13° -> 30°), then back to level.
// The forearm does not turn. Camera = t-supported-db-wrist-lever. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('low', 't-supported-db-wrist-lever-low', '单头哑铃前压（下半段）', 'Supported Single-Head Dumbbell Wrist Lever (Low Range)', {
  // r4 (2026-12-03): close-up from fit joints / pad / k only (no camera.target / dist); left hand hangs at the left side of the bench (its fixed dumbbell hidden behind the hips / thighs)
  camera: { dir: [-0.9075, 0.2174, 0.3594], fit: ['head', 'leftElbow', 'leftToe'], pad: 0.1, k: 0.724, fov: 30 },
  restL: { wrist: [0.3, 0.55, 0], finger: [0, -1, 0], normal: [-1, 0, 0] },
});
