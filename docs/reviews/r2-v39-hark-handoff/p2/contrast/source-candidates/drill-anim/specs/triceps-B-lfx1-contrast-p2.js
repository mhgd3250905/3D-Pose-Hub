import base from './triceps-B-lfx1.js';

// Per-prop material candidate for parallettes.
const material = {
  "parallettes": {
    "tubeColour": "#575a64"
  }
};

export default {
  ...base,
  id: 'triceps-B-lfx1-contrast-p2',
  revisionOf: base.id,
  props: base.props.map(prop => material[prop.type] ? { ...prop, ...material[prop.type] } : prop),
};
