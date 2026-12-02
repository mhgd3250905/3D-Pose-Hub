import base from './t-wall-handstand-hold.js';

// Per-prop material candidate for wall, mat.
const material = {
  "wall": {
    "base": "#474a50"
  },
  "mat": {
    "colour": "#545861",
    "edgeColour": "#575b64"
  }
};

export default {
  ...base,
  id: 't-wall-handstand-hold-contrast-p2',
  revisionOf: base.id,
  props: base.props.map(prop => material[prop.type] ? { ...prop, ...material[prop.type] } : prop),
};
