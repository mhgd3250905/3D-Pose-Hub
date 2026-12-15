// Alternate a right and a left curtsy, retaining the two original 4 s phases.
// Use a flat articulated forefoot and solve the support knee over the foot.
import original from './h-curtsy-lunge.js';
import { build, DEG, sg } from './_home-armfix-r1.mjs';
import { TH, SH, add, sub, mul, dot, len, cross, nrm, bodyX } from './_fb4a-body.mjs';

const { duration, tracks: { down, uR, uL } } = original.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const half = .100;
// u is step progress, d is squat depth, g is the stance leg's side.
const sample = (u, d, g) => {
  const tilt = 2 + 5 * u + 6 * d;
  const pelvis = [g * (.046 * u + .008 * d), .953 - .095 * u - .265 * d, .010 - .214 * u - .017 * d];
  const B = bodyX(pelvis, { up: Y, front: Z, rot: [[X, tilt]] });
  const legs = {};
  for (const s of ['left', 'right']) {
    const sign = sg(s), rear = sign !== g;
    const v = rear ? u : 0, pitch = rear ? 30 * v + 34 * d : 0;
    const heading = sign * 22 * v;
    const p = pitch * DEG, h = heading * DEG;
    // Allow for deformation of the V6 toe pad on either side of 30 degrees.
    const high = Math.max(0, pitch - 30);
    const rise = .0202 + .00065 * pitch / 30 - .000042 * high + .030 * Math.sin(Math.PI * v);
    const depth = .1457756 * Math.cos(p) - .0640207653 * Math.sin(p) - .000039 * pitch + .000016 * high;
    // Move back before crossing. At full reach the pad stays fixed while
    // the heel lifts and the rear knee approaches the floor.
    const ankle = [
      sign * (half - .294 * v ** 1.6) - depth * Math.sin(h),
      rise + .0640207653 * Math.cos(p) + .1457756 * Math.sin(p),
      .1457756 - .642 * v - depth * Math.cos(h),
    ];
    // In the support phase intersect the knee circle with the sagittal
    // plane through the planted shoe. Ease off that constraint on takeoff.
    const H = B.hip(s), axis = sub(ankle, H), L = len(axis), e = nrm(axis);
    const across = [Math.cos(h), 0, -Math.sin(h)];
    let poleDirection = nrm(cross(e, across));
    if (!rear || v < .25) {
      const a = (TH * TH - SH * SH + L * L) / (2 * L);
      const radius = Math.sqrt(TH * TH - a * a);
      const n = nrm(cross(poleDirection, e));
      const blend = Math.min(1, 4 * v);
      const weight = 1 - blend * blend * (3 - 2 * blend);
      const k = weight * (ankle[0] - H[0] - e[0] * a - radius * poleDirection[0]) / (radius * n[0]);
      poleDirection = add(mul(poleDirection, Math.sqrt(1 - k * k)), mul(n, k));
    }
    legs[s] = { ankle, pitch, heading, pole: add(H, poleDirection) };
  }
  return { legs, pelvis, tilt };
};

const cycle = down.map(([, d], i) => sample(uR[i][1] + uL[i][1], d, uL[i][1] ? -1 : 1));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world',
  ankle: t => at(t).legs[s].ankle,
  pole: t => at(t).legs[s].pole,
  rot: [[X, t => at(t).legs[s].pitch], [Y, t => at(t).legs[s].heading]],
});
// The palms face one another in front of the chest with room for the fingers.
const hand = s => ({ ...original.pose.base.hands[s], wrist: [sg(s) * .12, 1.235, .245] });
const motion = build(duration, {
  ...original.pose.base,
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [[X, -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, {
  down, uR, uL,
  leftPad: t => -at(t).legs.left.pitch,
  rightPad: t => -at(t).legs.right.pitch,
});

export default {
  ...original, id: 'h-curtsy-lunge-r2', revisionOf: original.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'leftPad', right: 'rightPad' } },
  reviewed: false, releaseEligible: false,
};
