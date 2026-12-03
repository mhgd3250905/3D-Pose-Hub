// t-supported-db-supination 单头哑铃外旋 (Supported Single-Head Dumbbell Supination) · wrist-db r1 (2026-12-03, sandbox draft).
// As t-supported-db-pronation, turning the other way: the head falls outward to near level, then back up. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('sup', 't-supported-db-supination', '单头哑铃外旋', 'Supported Single-Head Dumbbell Supination', {
  // r4 (2026-12-03): close-up from fit joints / pad / k only (no camera.target / dist); left hand behind the lower back (its fixed dumbbell hidden behind the torso)
  camera: { dir: [-0.2277, 0.3675, 0.9017], fit: ['rightElbow'], pad: 0.1, k: 2.6863, fov: 30 },
  restL: { wrist: [0.05, 0.7, -0.14], finger: [-1, 0, 0], normal: [0, 0, -1] },
});
