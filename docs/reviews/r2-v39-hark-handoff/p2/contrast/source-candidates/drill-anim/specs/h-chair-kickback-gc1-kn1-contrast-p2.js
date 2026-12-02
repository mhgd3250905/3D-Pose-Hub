import base from './h-chair-kickback-gc1-kn1.js';

// Per-prop material candidate for chair.
const material = {
  "chair": {
    "colour": "#62666e",
    "padColour": "#51555c"
  }
};

export default {
  ...base,
  id: 'h-chair-kickback-gc1-kn1-contrast-p2',
  revisionOf: base.id,
  props: base.props.map(prop => material[prop.type] ? { ...prop, ...material[prop.type] } : prop),
};
