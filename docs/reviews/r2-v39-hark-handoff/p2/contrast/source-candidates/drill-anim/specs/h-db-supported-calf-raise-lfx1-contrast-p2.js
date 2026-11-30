import base from './h-db-supported-calf-raise-lfx1.js';

// Per-prop material candidate for dumbbell.
const material = {
  "dumbbell": {
    "shaftColour": "#575d68",
    "plateColour": "#626875"
  }
};

export default {
  ...base,
  id: 'h-db-supported-calf-raise-lfx1-contrast-p2',
  revisionOf: base.id,
  props: base.props.map(prop => material[prop.type] ? { ...prop, ...material[prop.type] } : prop),
};
