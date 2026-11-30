// Preserve the original lift, support arm, and band. Move the finite wall edge clear of the shoe.
import base from './hip-flexors-B.js';

const wallAt = [0.423, 0, 0.510];
const props = base.props.map(prop => prop.type === 'wall' ? { ...prop, at: wallAt } : prop);

export default { ...base, id: 'hip-flexors-B-wall-clearance-va1', revisionOf: base.id, props };
