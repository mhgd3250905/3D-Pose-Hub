import base from './h-long-lever-copenhagen-hold-r2.js';

export default {
  ...base,
  id: 'h-long-lever-copenhagen-hold-r3',
  revisionOf: base.id,
  // Separate the bench from the suspended shoe while retaining the upper shoe's seat contact.
  props: base.props.map(prop => prop.type === 'bench'
    ? { ...prop, at: [prop.at[0], prop.at[1], 0.245], width: 0.235 }
    : prop),
};
