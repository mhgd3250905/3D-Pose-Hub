// Centre the palm pad over the 35 mm front rail and distribute
// pronation between the forearm and wrist.
import source from './g-cable-hip-extension-r2.js';
const {hands} = source.pose.base;
const base = {
  ...source.pose.base,
  hands: {...hands, left: {...hands.left, elbowTwist:44}},


};
// Let the free toes clear the floor through the return as well.
const tracks = {...source.timeline.tracks};
const key = Object.keys(source.pose.deltas).find(k=>source.pose.deltas[k].feet.right.rot);
tracks[key] = tracks[key].map(([time,pitch,ease])=>[time,pitch-3,ease]);
export default {
  ...source,id:'g-cable-hip-extension-r3',revisionOf:source.id,
  pose:{...source.pose,base},
  timeline:{...source.timeline,tracks},
  props:[{...source.props[0],at:[.115,0,.512]},...source.props.slice(1)],
};

