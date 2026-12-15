// Centre the palm pad over the 35 mm front rail and distribute
// pronation between the forearm and wrist.
import source from './g-cable-hip-abduction-r2.js';
const {hands} = source.pose.base;
const base = {
  ...source.pose.base,
  hands: {...hands, left: {...hands.left, elbowTwist:55}},
};

export default {
  ...source,id:'g-cable-hip-abduction-r3',revisionOf:source.id,
  pose:{...source.pose,base},
  props:[{...source.props[0],at:[.645,0,.215]},...source.props.slice(1)],
};

