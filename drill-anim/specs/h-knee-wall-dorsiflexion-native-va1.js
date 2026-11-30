import baseline from './h-knee-wall-dorsiflexion-native.js';

// Align the wall face with the front knee at maximum reach on the pinned
// body. The original shoe and knee targets already define the stance.
const props = structuredClone(baseline.props);
const wall = props.find(prop => prop.type === 'wall');
wall.at[2] = 0.3455;

export default {
  ...baseline,
  id: 'h-knee-wall-dorsiflexion-native-va1',
  props,
};
