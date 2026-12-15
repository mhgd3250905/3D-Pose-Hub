// Move only the free hand. The old chest-frame wrist target left the hand
// hanging above the waist and bent sharply relative to the forearm. Place
// the palm on the upper hip, elbow behind the body and fingers along the hip.
import original from './h-short-side-plank-lfx2.js';

const spec = structuredClone(original);
spec.id = 'h-short-side-plank-lfx3';
spec.pose.base.hands.right = {
  mode: 'free', frame: 'hips',
  palmAt: [-.1466, .985, .02],
  finger: [0, -1, 1], normal: [1, 0, 0],
  poleLow: [-.214, 1.20, -.19], elbowTwist: 27,
};

export default spec;
