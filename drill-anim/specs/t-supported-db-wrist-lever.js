// t-supported-db-wrist-lever 单头哑铃前压抬起 (Supported Single-Head Dumbbell Wrist Lever) · wrist-db r1 (2026-12-03, sandbox draft).
// Seated, right forearm on a stool, thumb up with the head in front: the wrist tips toward the little finger (head forward and down),
// then toward the thumb (head back near upright). The forearm does not turn. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('lever', 't-supported-db-wrist-lever', '单头哑铃前压抬起', 'Supported Single-Head Dumbbell Wrist Lever', {
  camera: { dir: [-1, 0.22, 0.4], fit: ['rightElbow', 'rightWrist', 'rightPalm'], pad: 0.1, fov: 30, target: [-0.30, 0.70, 0.50], dist: 1.45 },
});
