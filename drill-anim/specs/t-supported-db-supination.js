// t-supported-db-supination 单头哑铃外旋 (Supported Single-Head Dumbbell Supination) · wrist-db r1 (2026-12-03, sandbox draft).
// As t-supported-db-pronation, turning the other way: the head falls outward to near level, then back up. Builder: _wrist-db-r1.mjs.
import { wristDbDrill } from './_wrist-db-r1.mjs';
export default wristDbDrill('sup', 't-supported-db-supination', '单头哑铃外旋', 'Supported Single-Head Dumbbell Supination', {
  camera: { dir: [-0.2, 0.45, 1], fit: ['rightElbow', 'rightWrist', 'rightPalm'], pad: 0.1, fov: 30, target: [-0.43, 0.72, 0.40], dist: 1.42 },
});
