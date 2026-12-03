import original, { beatFrames, duration, handUp, limbAt, rows as originalRows } from './h-breaking-six-step-slow-r3.js';

export { beatFrames, duration, handUp, limbAt };

// World-space right elbow poles for the sixth-step weight transfer, sampled at 30 fps.
// The r3 solution supplies every other authored coordinate and the two planted palm targets.
const firstFrame = 225;
const rightElbowPoles = [
  [0.23972, 0.23114, 0.78351], // 225
  [0.13504, 0.23028, 0.84619], // 226
  [0.02163, 0.2364, 0.89078], // 227
  [-0.09707, 0.24933, 0.91592], // 228
  [-0.21571, 0.25505, 0.92137], // 229
  [-0.32738, 0.21952, 0.9079], // 230
  [-0.4302, 0.16061, 0.8751], // 231
  [-0.48266, 0.10464, 0.84235], // 232
  [-0.51788, 0.11287, 0.8109], // 233
  [-0.47372, 0.13998, 0.81716], // 234
  [-0.41953, 0.18376, 0.82544], // 235
  [-0.36323, 0.17685, 0.84031], // 236
  [-0.31505, 0.17835, 0.84638], // 237
  [-0.25878, 0.18669, 0.84851], // 238
  [-0.19623, 0.20111, 0.84507], // 239
  [-0.12538, 0.21408, 0.83581], // 240
  [-0.03374, 0.20549, 0.82012], // 241
  [0.0158, 0.24467, 0.79511], // 242
  [0.05971, 0.28174, 0.76645], // 243
  [0.10517, 0.32235, 0.72436], // 244
  [0.14228, 0.3612, 0.67983], // 245
];

const tracks = { ...original.timeline.tracks };
for (const [name, delta] of Object.entries(original.pose.deltas)) {
  const pole = delta.hands?.right?.pole;
  if (!pole) continue;
  const axis = pole.indexOf(1);
  tracks[name] = tracks[name].map((key, frame) => {
    const corrected = rightElbowPoles[frame - firstFrame];
    return corrected ? [key[0], corrected[axis], key[2]] : key;
  });
}

export const rows = originalRows.map((row, frame) => {
  const pole = rightElbowPoles[frame - firstFrame];
  if (!pole) return row;
  return { ...row, hands: { ...row.hands, right: { ...row.hands.right, pole } } };
});

export default {
  ...original,
  revisionOf: original.id,
  timeline: { ...original.timeline, tracks },
};
