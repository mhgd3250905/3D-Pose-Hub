import previous, { bar } from './h-doorway-bar-negative-pull-up.js';

export { bar, chair, duration, eccentric } from './h-doorway-bar-negative-pull-up.js';

const [shaft, negativeJamb, positiveJamb, lintel, chair] = previous.props;
const jambCenter = 0.540;
const lintelY = 2.050;
const jambs = [negativeJamb, positiveJamb].map((jamb, index) => ({
  ...jamb,
  at: [(index === 0 ? -1 : 1) * jambCenter, 0, jamb.at[2]],
  size: [jamb.size[0], 2.106, jamb.size[2]],
}));

// The shaft ends enter compact brackets that overlap the timber jambs by 3 mm.
const mounts = [-1, 1].map(side => ({
  type: 'wall',
  at: [side * 0.478, bar.y - 0.028, bar.z + 0.028],
  size: [0.028, 0.056, 0.056],
  base: '#454850',
}));

export default {
  ...previous,
  id: 'h-doorway-bar-negative-pull-up-r2',
  props: [
    { ...shaft, supports: false },
    ...jambs,
    { ...lintel, at: [0, lintelY, lintel.at[2]], size: [2 * jambCenter + jambs[0].size[0], ...lintel.size.slice(1)] },
    ...mounts,
    chair,
  ],
};
