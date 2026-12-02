import { add, build, DEG, FA, keys, mul, REST, sub, UA } from './_home-armfix-r1.mjs';
import original from './h-shoulder-height-band-external-rotation.js';

const { duration } = original.timeline;
const turn = keys([[0, 0], [0.20, 0], [1.25, 1], [1.72, 1], [3.65, 0]], duration / 2);
const upperArm = [-1, 0, 0];
const elbow = add(REST.shoulder('right'), mul(upperArm, UA));
const elevation = t => 90 * DEG * turn(t);
const forearm = t => [0, Math.sin(elevation(t)), Math.cos(elevation(t))];
const gripRoll = 32 * DEG;
function palm(t) {
  const angle = elevation(t);
  return add(mul([0, -Math.cos(angle), Math.sin(angle)], Math.cos(gripRoll)), mul(upperArm, Math.sin(gripRoll)));
}

const body = original.pose.base;
const motion = build(duration, {
  ...body,
  hands: {
    ...body.hands,
    right: {
      mode: 'free', frame: 'chest', relax: 0,
      wrist: t => add(elbow, mul(forearm(t), FA)), finger: forearm, normal: palm, poleUp: elbow,
    },
  },
}, { turn });

const anchor = [-0.445, 1.300, 1.015];
const shift = sub(anchor, original.props.find(prop => prop.type === 'anchor').at);
const doorShift = [shift[0], 0, shift[2]];
const props = original.props.map(prop => {
  if (prop.type === 'wall') return { ...prop, at: add(prop.at, doorShift) };
  if (prop.type === 'anchor') return { ...prop, at: anchor };
  if (prop.type === 'dHandle') return { ...prop, lean: 0.12 };
  if (Array.isArray(prop.from)) return { ...prop, from: add(prop.from, shift), to: anchor };
  return prop;
});

export default {
  ...original,
  revisionOf: original.id,
  timeline: { ...original.timeline, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  camera: { ...original.camera, dir: [-Math.SQRT1_2, 0.24, Math.SQRT1_2] },
  props,
};
