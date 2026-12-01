import { floorPushup } from './_floor-pushup-r1.mjs';

// Show a fixed left lead in this set. Reverse the lead for the following set.
const spec = floorPushup({
  id: 'h-staggered-pushup', name: '前后错位俯卧撑', nameEn: 'Staggered Push-Up',
  stagger: 0.115, halfWidth: 0.215, view: [-0.4, 0.68, 1],
});

// With one wrist 23 cm ahead of the other, the two arms bend by different
// amounts. Solve for the height of the chest and let both planted arms follow.
const base = spec.pose.base;
const bottom = spec.pose.deltas.down;
const legReaches = base.constraints.filter(c => c.type === 'reach' && c.limb.endsWith('Leg'));
const alignment = base.constraints.filter(c => c.type === 'legAlign').map(c => ({ ...c, weight: 3 }));
base.constraints = [
  ...legReaches, ...alignment,
  { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: 0.501, weight: 7 },
  { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.009, weight: 0.08 },
];
bottom.constraints = [{}, {}, {}, {}, { value: 0.304 }, { value: -0.055 }];
for (const side of ['left', 'right']) {
  base.feet[side].at[0] += 0.009;
  bottom.feet[side].at[0] += 0.009;
}

export default spec;
