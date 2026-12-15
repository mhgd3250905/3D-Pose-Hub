// Rear-foot-elevated split squat. Keep the two original 4 s repetitions.
// The toe box rests laces-down on the seat and the ankle pivots about it.
import original from './h-bulgarian-sc2.js';
import { build, DEG, REST } from './_home-armfix-r1.mjs';
import { sub, restToWorld } from './_fb4a-body.mjs';

const { duration, tracks: { down } } = original.timeline;
const [chair] = original.props;
const x = [1, 0, 0], l = REST.hip('left')[0], r = REST.hip('right')[0];
const hipOffset = sub(REST.hip('left'), REST.pelvis);
const u = t => down[Math.round(t * 30) % down.length][1];
const tilt = t => 8 + 8 * u(t);
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
function pelvis(t) {
  // Compensate for pelvis tilt so the hip joints descend vertically.
  const h = restToWorld({ ...hips, rot: [[x, tilt(t)]] }, hipOffset);
  return [0, .813 - .320 * u(t) - h[1], .046 - h[2]];
}
const pitch = t => 143 + 13.4 * u(t);
function rearAnkle(t) {
  // V6 ankle-to-toe bind vector, rotated about a fixed point on the chair.
  const p = pitch(t) * DEG;
  const dy = .0640207653 * Math.cos(p) + .1457756 * Math.sin(p);
  const dz = .0640207653 * Math.sin(p) - .1457756 * Math.cos(p);
  return [r, chair.height + .0398 + dy, chair.at[2] + .071 + dz];
}
const g = build(duration, {
  ...original.pose.base, pelvis, hips: { ...hips, rot: [[x, tilt]] },
  chest: { waist: [[x, t => -tilt(t) / 4]] },
  feet: {
    left: { mode: 'floor', at: [l, .37], heading: 0, pitch: 0, pole: [l, .5, 1.2] },
    right: { mode: 'free', frame: 'world', ankle: rearAnkle, rot: [[x, pitch]], pole: [r, -.4, .05] },
  },
}, { down, hinge: t => 164 - pitch(t) });

export default {
  ...original, id: 'h-bulgarian-r2', revisionOf: original.id, fps: 30, breath: 0,
  timeline: { duration, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { right: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
