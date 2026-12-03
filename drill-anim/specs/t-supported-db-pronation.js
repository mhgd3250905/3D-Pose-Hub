// t-supported-db-pronation 单头哑铃内旋 (Supported Single-Head Dumbbell Pronation) · wrist-db r1 (2026-12-03, sandbox draft).
// Seated, right forearm on a stool, wrist past its edge; thumb up with the dumbbell upright, the forearm turns in until the head is near
// level toward the midline, then back up. Lower 2 s, hold 0.5 s, return 2 s. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('pro', 't-supported-db-pronation', '单头哑铃内旋', 'Supported Single-Head Dumbbell Pronation', {
  camera: { dir: [-0.2, 0.45, 1], fit: ['rightElbow', 'rightWrist', 'rightPalm'], pad: 0.1, fov: 30, target: [-0.19, 0.72, 0.40], dist: 1.42 },
});
