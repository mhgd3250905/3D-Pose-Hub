import { doorwayPull } from './_r3-doorway-pull-up.mjs';

const chinUp = doorwayPull({
  id: 'h-doorway-bar-full-chin-up',
  name: '门框单杠完整反手引体',
  nameEn: 'Full Doorway Chin-Up',
  assisted: false,
});

// Align the hanging shoes with the bent shins. Keep both legs still relative to the pelvis.
for (const foot of Object.values(chinUp.pose.base.feet)) foot.pitch = 35;
for (const [track, delta] of Object.entries(chinUp.pose.deltas)) {
  const foot = delta.feet?.left ?? delta.feet?.right;
  const offset = foot?.at?.[1] === 1 ? 0.18 : foot?.lift === 1 ? -0.06 : 0;
  if (offset) chinUp.timeline.tracks[track] = chinUp.timeline.tracks[track].map(([time, value, easing]) =>
    [time, +(value + offset).toFixed(5), easing]);
}

export default chinUp;
