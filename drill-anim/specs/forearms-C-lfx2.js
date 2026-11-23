// forearms-C-lfx2 (legacy-fix r2 batch 2 / 2a closeout, 2026-11-23, codex/legacy-fix-r2-b2): built on forearms-C-lfx1.js.
// lfx1 opened v5.hubGraspHands on both sides because the source has a dumbbell prop attached to each hand, but the hub draws no left
// dumbbell in this one-arm action: V5 showed an empty hub fist on the free left hand (measured: no implement within 15 cm of it, and that fist sat 3.9 mm into the left thigh where the open hand was 61 mm clear).
// v5.hubGraspHands ["right"] only: the free left hand keeps the V5 open hand as before. Pose, timeline, props, camera unchanged.
import base from './forearms-C-lfx1.js';
export default { ...base, id: 'forearms-C-lfx2', revisionOf: 'forearms-C-lfx1', v5: { ...base.v5, hubGraspHands: ['right'] } };
