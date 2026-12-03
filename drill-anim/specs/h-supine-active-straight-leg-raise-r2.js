import original from './h-supine-active-straight-leg-raise.js';

const garmentClearance = 0.0038;
const pose = structuredClone(original.pose);
pose.base.pelvis[1] += garmentClearance;

// Carry the working ankle and knee pole up with the hip so the accepted knee angle and lift arc stay the same.
const tracks = { ...original.timeline.tracks };
for (const [name, delta] of Object.entries(pose.deltas)) {
  const workingFoot = delta.feet?.right;
  if (workingFoot?.ankle?.[1] === 1 || workingFoot?.pole?.[1] === 1) {
    tracks[name] = tracks[name].map(([time, height, easing]) => [time, height + garmentClearance, easing]);
  }
}

export default {
  ...original,
  revisionOf: original.id,
  timeline: { ...original.timeline, tracks },
  pose,
};
