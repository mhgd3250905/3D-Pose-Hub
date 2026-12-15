// V5 fixed dumbbell grips. Hold a split stance for both slow repetitions.
import original from './h-db-split-squat-lfx1.js';
import { REST, TH, SH, add, sub, rotV } from './_fb4a-body.mjs';

const s = structuredClone(original);
s.id = 'h-db-split-squat-r2';
s.revisionOf = original.id;
s.fps = 30;
s.breath = 0;
const b = s.pose.base, t = s.timeline.tracks;
const [axis, lean] = b.hips.rot[0];
b.hips.rot = [];
for (const side of ['left', 'right']) {
  // Keep the world orientation of the accepted grips when straightening
  // the trunk. Let the weights hang directly below the shoulders.
  const h = b.hands[side], shoulder = REST.shoulder(side);
  for (const key of ['finger', 'normal']) h[key] = rotV(h[key], axis, lean);
  const offset = sub(h.wrist, shoulder);
  const angle = Math.atan2(offset[2], -offset[1]) * 180 / Math.PI;
  for (const key of ['wrist', 'poleUp']) h[key] = add(shoulder, rotV(sub(h[key], shoulder), axis, angle));

  const foot = b.feet[side];
  foot.at[0] = foot.pole[0] = REST.hip(side)[0];
  foot.lift = .00015;
}
// The V5 shoe is rigid. Preserve the fore-aft position of the rear toe
// as the higher fixed heel pitch reduces ankle flexion at full depth.
const tip = pitch => {
  const p = pitch * Math.PI / 180;
  return .2261355 * Math.cos(p) - .0818124 * Math.sin(p);
};
const rear = b.feet.right;
rear.at[1] += tip(rear.pitch) - tip(64);
rear.pitch = 64;

// Keep the hips on a vertical line. At the bottom the front thigh is level.
const hip = sub(REST.hip('left'), REST.pelvis), hipZ = -.145;
const kneeDepth = hipZ + TH - b.feet.left.at[1];
const bottom = .084021 + b.feet.left.lift + Math.sqrt(SH ** 2 - kneeDepth ** 2);
for (const [i, [, u]] of t.work.entries()) {
  t.k1[i][1] = .836 + (bottom - .836) * u - hip[1];
  t.k2[i][1] = hipZ - hip[2];
}
delete t.kn1y;
delete s.pose.deltas.kn1y;
s.reviewed = false;
s.releaseEligible = false;
export default s;
