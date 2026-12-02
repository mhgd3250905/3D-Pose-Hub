import base from './h-knee-wall-dorsiflexion-native-va1.js';

const props = base.props.map(prop => prop.type === 'wall' ? { ...prop, rimK: 0 } : prop);

export default { ...base, id: 'h-knee-wall-dorsiflexion-native-wall-rim-off-va1', props };
