import published from './erectors-C-et1.js';

// The feet and the Roman chair's lower supports share the same rail. Increase
// the reach measured along that rail to fit the archived V5 leg dimensions.
const rail = [0, Math.SQRT1_2, Math.SQRT1_2];
const front = [0, -Math.SQRT1_2, Math.SQRT1_2];
const originalLeg = 0.7629349968;
const thigh = 0.409740017;
const shin = 0.416772535;
const target = 177.5 * Math.PI / 180;
const lateralDifference = 0.081543 - 0.08;
const railLength = Math.sqrt(thigh ** 2 + shin ** 2 - 2 * thigh * shin * Math.cos(target) - lateralDifference ** 2);
const railChange = originalLeg - railLength;
const rollerContactInset = 0.0046;
const alongRail = p => p.map((x, i) => x + rail[i] * railChange);
const feet = Object.fromEntries(Object.entries(published.pose.base.feet).map(([side, foot]) =>
  [side, { ...foot, ankle: alongRail(foot.ankle) }]));
const props = published.props.map(p => p.type === 'romanChair' ? {
  ...p,
  plate: alongRail(p.plate),
  roller: alongRail(p.roller).map((x, i) => x + front[i] * rollerContactInset),
} : p);

export default {
  ...published,
  id: 'erectors-C-et1-va1',
  revisionOf: published.id,
  pose: { ...published.pose, base: { ...published.pose.base, feet } },
  props,
};
