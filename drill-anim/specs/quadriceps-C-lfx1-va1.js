import published from './quadriceps-C-lfx1.js';

// The archived V5 model has longer legs than the rig used to author the old arc.
// Keep the thigh on the seat and swing only the shin around the machine pivot.
const hipX = 0.081543;
const hipY = 0.572241788;
const hipZ = 0.022135241;
const thighLength = 0.409740017;
const shinLength = 0.416772535;
const kneeDrop = 0.012;
const kneeY = hipY - kneeDrop;
const kneeZ = hipZ + Math.sqrt(thighLength ** 2 - kneeDrop ** 2);
const bottom = 90;
const top = 4;
const radians = Math.PI / 180;
const pose = published.pose;
const { ext, offY, offZ } = pose.deltas;

const footPair = (make) => ({
  left: make('left', hipX),
  right: make('right', -hipX),
});
function ankle(x, pitch) {
  return [
    x,
    kneeY - shinLength * Math.sin(pitch * radians),
    kneeZ + shinLength * Math.cos(pitch * radians),
  ];
}

const start = ankle(hipX, bottom);
const end = ankle(hipX, top);
function arcOffset(index) {
  return published.timeline.tracks.ext.map(([time, amount, easing]) => {
    const pitch = bottom + (top - bottom) * amount;
    const chord = start[index] + (end[index] - start[index]) * amount;
    return [time, ankle(hipX, pitch)[index] - chord, easing];
  });
}
function offsetTarget(x, index) {
  const position = ankle(x, bottom);
  position[index] += 1;
  return position;
}

export default {
  ...published,
  id: 'quadriceps-C-lfx1-va1',
  revisionOf: published.id,
  timeline: {
    ...published.timeline,
    tracks: { ...published.timeline.tracks, offY: arcOffset(1), offZ: arcOffset(2) },
  },
  pose: {
    ...pose,
    base: {
      ...pose.base,
      feet: footPair((side, x) => ({
        ...pose.base.feet[side],
        ankle: ankle(x, bottom),
        pole: [x, kneeY, kneeZ],
      })),
    },
    deltas: {
      ...pose.deltas,
      ext: {
        ...ext,
        feet: footPair((side, x) => ({
          ...ext.feet[side],
          ankle: ankle(x, top),
          rot: [[[1, 0, 0], top - bottom]],
        })),
      },
      offY: {
        ...offY,
        feet: footPair((side, x) => ({ ...offY.feet[side], ankle: offsetTarget(x, 1) })),
      },
      offZ: {
        ...offZ,
        feet: footPair((side, x) => ({ ...offZ.feet[side], ankle: offsetTarget(x, 2) })),
      },
    },
  },
};
