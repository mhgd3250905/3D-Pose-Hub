// Keep the original 47 cm overhand grip and eight-second hold/lower/return.
// Both hands stay pinned to the same shaft in the fixed-bar adapter.
import source from './h-flexed-arm-hang.js';

const s = structuredClone(source);
s.id = 'h-flexed-arm-hang-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  // Lead with the elbows down and slightly out. Distribute the pronation
  // along the forearms while the grip stays fixed from top to bottom.
  const hand = s.pose.base.hands[side];
  hand.pole = [sign * .40, 1.60, .20];
  hand.elbowTwist = sign * 62;

  // Hang the thighs vertically and fold the shins behind the hips.
  // These world-space offsets leave the leg motion locked to the pelvis.
  s.pose.base.feet[side].pitch = 55;
  for (const [key, delta] of Object.entries(s.pose.deltas)) {
    const foot = delta.feet?.[side];
    if (!foot) continue;
    const poleX = foot.pole?.[0] === 1;
    const offset = foot.at?.[1] === 1 ? -.34 : foot.lift === 1 ? -.05 : 0;
    if (!poleX && !offset) continue;
    s.timeline.tracks[key] = s.timeline.tracks[key].map(([time, value, easing]) =>
      [time, poleX ? sign * .10 : +(value + offset).toFixed(5), easing]);
  }
}
export default s;
