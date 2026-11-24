// forearms-B-lfx4 (legacy-fix r2 batch 2 item 2d round 2, 2026-11-23, codex/legacy-fix-r2-b2): built on forearms-B-lfx3 (unchanged file).
// lfx3 sandbox probe2 + measure: posErr 0, right forearm on the right thigh (2.6 mm), dumbbell in the grip (0.1 mm, no penetration), but
// the left hand sits 10.6 mm above the left knee: its hub touch solve (hands.left.touch, clear 2 mm on the hub skin) parks it on the hub
// knee, whose surface is higher than the V5 one.
// Change: the left hand's touch solve is dropped and its world wrist pin is set where the solve left it ([0.1211, 0.5934, 0.3656], read
// off the lfx3 dump) plus the offset.py step onto the V5 left thigh to 2 mm clear: LW. Everything else unchanged.
import base from './forearms-B-lfx3.js';
const LW = [0.11885, 0.58610, 0.36167];
const b = base.pose.base, { touch, ...left } = b.hands.left;
export default { ...base, id: 'forearms-B-lfx4', revisionOf: 'forearms-B-lfx3',
  pose: { ...base.pose, base: { ...b, hands: { ...b.hands, left: { ...left, wrist: LW } } } } };
