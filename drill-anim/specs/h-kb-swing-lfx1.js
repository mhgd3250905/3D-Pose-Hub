// h-kb-swing-lfx1 (legacy-fix r2 batch 2 item 3, 2026-11-23, codex/legacy-fix-r2-b2): built on h-kb-swing-r7.js (unchanged file).
// Audit r2: V5 drew its plain open right hand round the kettlebell handle (hand 20 mm into the bell; the native grasp-32mm kettlebell is not
// a straight 32 mm handle on the hand +Z axis, so grip-rules v5.grip does not apply). Change (the forearms-C template, one-hand kettlebell in
// the hub's accepted frozen fist): the native kettlebell prop is replaced by the two source dumbbells the dumbbell-grasp template needs; the
// lfx recipe sets hands dumbbell-grasp / dumbbell-grasp + fixedKettlebell { attach: rightHand, model: straight-grip-kettlebell-r1 } (the
// frozen fist's dumbbells hidden, the kettlebell's straight handle on the fist shaft axis). v5.hubGraspHands ['right']: V5 shows that fist in
// the V5 look on the swinging hand only; the free left hand keeps the V5 open hand (its hub fist is not drawn). Pose, timeline, camera unchanged.
import base from './h-kb-swing-r7.js';
export default { ...base, id: 'h-kb-swing-lfx1', revisionOf: base.id, v5: { ...(base.v5 || {}), hubGraspHands: ['right'] },
  props: [...base.props.filter(p => p.type !== 'kettlebell'), { type: 'dumbbell', attach: 'leftHand' }, { type: 'dumbbell', attach: 'rightHand' }] };
