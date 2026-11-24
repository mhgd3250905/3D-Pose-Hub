import previous from './h-overhead-triceps-stretch-r4.js';

// Keep the standing leg solve. The right elbow aims upward while its palm
// reaches behind the shoulder. The left palm rests against the raised elbow.
const base = previous.pose.base;
const hands = {
  right: {
    mode: 'free', frame: 'world', wrist: [-0.113, 1.491, -0.1265],
    finger: [0.43, -0.90, 0.045], normal: [0, 0, 1],
    pole: [-0.205, 1.635, 0.218], relax: 0.85,
  },
  left: {
    mode: 'free', frame: 'world', palmAt: [-0.162, 1.608, 0.109],
    finger: [-0.75, -0.25, -0.61], normal: [-0.2, -0.2, -0.96],
    pole: [0.26, 1.47, 0.66], relax: 0.85,
  },
};
export default {
  ...previous,
  id: 'h-overhead-triceps-stretch-vision-r1',
  revisionOf: 'h-overhead-triceps-stretch-lfx1',
  timeline: { ...previous.timeline, tracks: { stretch: previous.timeline.tracks.stretch, kn1y: previous.timeline.tracks.kn1y } },
  pose: {
    base: { ...base, hands },
    deltas: {
      kn1y: previous.pose.deltas.kn1y,
      stretch: { hands: { right: { wrist: [-0.110, 1.484, -0.1283] }, left: { palmAt: [-0.1595, 1.605, 0.1055] } } },
    },
  },
};
