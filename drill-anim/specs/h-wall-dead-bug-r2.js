import source from './h-wall-dead-bug.js';

const spec = structuredClone(source);
spec.id = 'h-wall-dead-bug-r2';
spec.revisionOf = source.id;

// Turn each elbow's bend plane around the fixed shoulder-to-wrist line.
// Match the upper-arm and forearm rolls to the palms pinned flat on the wall.
for (const [side, sign] of [['left', -1], ['right', 1]]) {
  Object.assign(spec.pose.base.hands[side], {
    pole: [-0.608, 0.171, sign * 0.025],
    upperArmTwist: -sign * 97,
    elbowTwist: -sign * 102,
  });
}

export default spec;
