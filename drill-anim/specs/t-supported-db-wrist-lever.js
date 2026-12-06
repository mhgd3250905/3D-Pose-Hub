// t-supported-db-wrist-lever 单头哑铃前压抬起 (Supported Single-Head Dumbbell Wrist Lever) · wrist-db r1 (2026-12-03, sandbox draft).
// Seated, right forearm on a stool, thumb up with the head in front: the wrist tips toward the little finger (head forward and down),
// then toward the thumb (head back near upright). The forearm does not turn. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('lever', 't-supported-db-wrist-lever', '单头哑铃前压抬起', 'Supported Single-Head Dumbbell Wrist Lever', {
  // r4 (2026-12-03): close-up from fit joints / pad / k only (no camera.target / dist); left hand hangs at the left side of the bench (its fixed dumbbell hidden behind the hips / thighs)
  camera: { dir: [-0.9075, 0.2174, 0.3594], fit: ['head', 'leftElbow', 'leftToe'], pad: 0.1, k: 0.724, fov: 30 },
  restL: { wrist: [0.3, 0.55, 0], finger: [0, -1, 0], normal: [-1, 0, 0] },
});
