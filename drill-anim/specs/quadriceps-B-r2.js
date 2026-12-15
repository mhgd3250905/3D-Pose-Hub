import source from './quadriceps-B.js';

const {base} = source.pose;
const post = {...source.props[0], tieY: 0.49};
const [x, , z] = post.at;
const kneeLoop = [
  [-0.055, -0.008, 0.008],
  [-0.047, -0.008, -0.034],
  [-0.024, -0.008, -0.052],
  [0.005, -0.008, -0.056],
  [0.032, -0.008, -0.05],
  [0.055, -0.008, -0.032],
  [0.066, -0.008, 0.008],
].map(offset => ({bone: 'rightShin', offset}));
const route = [[x - 0.02, post.tieY, z - 0.04], ...kneeLoop, [x + 0.02, post.tieY, z - 0.04]];

export default {
  ...source,
  id: 'quadriceps-B-r2',
  revisionOf: source.id,
  alignBendPlanes: true,
  pose: {
    ...source.pose,
    base: {
      ...base,
      pelvis: [0, 0.942, 0.098],
      hands: {
        left: {...base.hands.left, elbowTwist: -23},
        right: {...base.hands.right, elbowTwist: 23},
      },
    },
  },
  // Keep the return path below the joint center and route it around the rear
  // knee surface. The two world endpoints stay attached to the post ring.
  props: [post, ...route.slice(1).map((to, i) => ({
    type: 'band', from: route[i], to, r: 0.007, sag: 0, colour: '#7a4a32',
  }))],
  keyFrames: [0.3, 0.7, 1.1, 2, 3.55],
};
