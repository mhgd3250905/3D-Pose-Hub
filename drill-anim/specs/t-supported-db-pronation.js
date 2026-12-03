// t-supported-db-pronation 单头哑铃内旋 (Supported Single-Head Dumbbell Pronation) · wrist-db r1 (2026-12-03, sandbox draft).
// Seated, right forearm on a stool, wrist past its edge; thumb up with the dumbbell upright, the forearm turns in until the head is near
// level toward the midline, then back up. Lower 2 s, hold 0.5 s, return 2 s. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('pro', 't-supported-db-pronation', '单头哑铃内旋', 'Supported Single-Head Dumbbell Pronation', {
  // r4 (2026-12-03): close-up from fit joints / pad / k only (no camera.target / dist); left hand behind the lower back (its fixed dumbbell hidden behind the torso)
  camera: { dir: [-0.1776, 0.4063, 0.8963], fit: ['pelvis', 'rightElbow', 'rightPalm'], pad: 0.1, k: 1.0313, fov: 30 },
  restL: { wrist: [0.05, 0.7, -0.14], finger: [-1, 0, 0], normal: [0, 0, -1] },
});
