import bridge from './h-full-bridge-controlled-hold-r2.js';

const { holdFrom, holdTo } = bridge.qa.fullBridge;

// Introduce the fuller curve after the crown brush and ease it out through descent.
const segmentedSpine = [
  [0, 0],
  [1.95, 0],
  [2.20, 0.24, 'smooth'],
  [holdFrom, 0.66, 'smooth'],
  [holdTo, 0.66],
  [7.40, 0.12, 'smooth'],
  [8.10, 0, 'smooth'],
];

export default {
  ...bridge,
  id: 'h-full-bridge-controlled-hold-r3',
  v5: { ...bridge.v5, segmentedSpine: true },
  timeline: {
    ...bridge.timeline,
    tracks: { ...bridge.timeline.tracks, segmentedSpine },
  },
};
