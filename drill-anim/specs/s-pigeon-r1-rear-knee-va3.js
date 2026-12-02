import base from './s-pigeon-r1-rear-knee-va2.js';

const pose = structuredClone(base);
pose.id = 's-pigeon-r1-rear-knee-va3';

// Seat the visible native V5 palm surfaces on the existing support blocks.
pose.pose.base.hands.left.palmAt[1] -= 0.0201;
pose.pose.base.hands.right.palmAt[1] -= 0.0210;

export default pose;
