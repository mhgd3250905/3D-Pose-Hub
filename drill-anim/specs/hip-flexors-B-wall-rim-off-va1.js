import base from './hip-flexors-B-wall-clearance-va1.js';

const props = base.props.map(prop => prop.type === 'wall' ? { ...prop, rimK: 0 } : prop);

export default { ...base, id: 'hip-flexors-B-wall-rim-off-va1', props };
