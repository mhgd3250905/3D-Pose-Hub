import original, { beatFrames, duration, handUp, limbAt, rows as originalRows } from './h-breaking-six-step-slow-r2.js';

export { beatFrames, duration, handUp, limbAt };

// World-space left elbow poles for the fifth-step weight transfer, sampled at 30 fps.
// The r2 solution supplies every other authored coordinate and the two planted palm targets.
const firstFrame = 205;
const leftElbowPoles = [
  [0.53741, 0.1562, 0.81986], // 205
  [0.63042, 0.1769, 0.76381], // 206
  [0.71504, 0.19124, 0.69608], // 207
  [0.78926, 0.19916, 0.61902], // 208
  [0.84129, 0.15778, 0.54095], // 209
  [0.82391, 0.11519, 0.53205], // 210
  [0.72896, 0.2063, 0.60679], // 211
  [0.64054, 0.24484, 0.67232], // 212
  [0.70617, 0.1848, 0.63559], // 213
  [0.80269, 0.12408, 0.55787], // 214
  [0.74222, 0.1907, 0.64693], // 215
  [0.59069, 0.26622, 0.75508], // 216
  [0.35739, 0.29631, 0.83074], // 217
  [0.05174, 0.31933, 0.81334], // 218
];

const tracks = { ...original.timeline.tracks };
for (const [name, delta] of Object.entries(original.pose.deltas)) {
  const pole = delta.hands?.left?.pole;
  if (!pole) continue;
  const axis = pole.indexOf(1);
  tracks[name] = tracks[name].map((key, frame) => {
    const corrected = leftElbowPoles[frame - firstFrame];
    return corrected ? [key[0], corrected[axis], key[2]] : key;
  });
}

export const rows = originalRows.map((row, frame) => {
  const pole = leftElbowPoles[frame - firstFrame];
  if (!pole) return row;
  return { ...row, hands: { ...row.hands, left: { ...row.hands.left, pole } } };
});

export default {
  ...original,
  revisionOf: original.id,
  timeline: { ...original.timeline, tracks },
};
