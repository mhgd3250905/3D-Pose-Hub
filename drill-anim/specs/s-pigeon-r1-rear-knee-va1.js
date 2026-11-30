import base from './s-pigeon-r1.js';

const pose = structuredClone(base);
pose.id = 's-pigeon-r1-rear-knee-va1';

// Keep the original planted shoe height and pitch. Extend the rear chain to 172 degrees.
// Keep its residual knee bend low with a pole directly below the pinned hip.
const rearFoot = pose.pose.base.feet.left;
rearFoot.ankle[2] = -0.84708768;
rearFoot.pole = [0.081543, -0.79347625, -0.03839934];

export default pose;
