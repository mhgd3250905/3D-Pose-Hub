// One right and one left reverse lunge per eight seconds. The same
// foot steps back, pushes off its forefoot, then comes through to hip height.
import source from './h-reverse-lunge-knee-drive.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, REST, add, sub, mul, sg, win, nrm, cross, len, reach, bodyX, lerp } from './_fb4a-body.mjs';

const { duration } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const footX = .10, hipX = REST.hip('left')[0], ground = .08417, top = 173;
const pitchAtPush = 64, trail = 9 * DEG;

// Solve from the moving forefoot, accounting for V6 toe-pad deformation.
function pad(pitch) {
  const p = pitch * DEG, high = Math.max(0, pitch - 30);
  return {
    y: .02015 + .00065 * pitch / 30 - .000042 * high + .06402077 * Math.cos(p) + .1457756 * Math.sin(p),
    z: .1457756 * Math.cos(p) - .06402077 * Math.sin(p) - .000039 * pitch + .000016 * high,
  };
}
function arm(body, side, stance, depth, drive) {
  const sign = sg(side), S = body.shoulder(side);
  const score = sign === stance ? .85 * drive - .55 * depth : .65 * depth - .55 * drive;
  const elbow = add(S, mul(nrm([sign * .08, -.23 + .05 * Math.abs(score), .18 * score]), UA));
  const finger = nrm([0, -.08 + .26 * Math.max(0, score) + .06 * (depth + drive), .22 + .04 * score]);
  return { wrist: add(elbow, mul(finger, FA)), finger, elbow };
}

function sample(i, stance) {
  const step = win(i, 6, 33), lift = win(i, 63, 92);
  // Lower at near-constant angular speed, easing both ends.
  const v = Math.max(0, (i - 101) / 18) - .5;
  const lower = .5 + 1.25 * v - 4 * v ** 5;
  const back = step * (1 - lift), drive = lift * (1 - lower);
  const depth = win(i, 6, 45) * (1 - win(i, 57, 85));
  const tilt = 4 + 13 * depth - 4 * drive;
  const hips = { up: Y, front: Z, rot: [[X, tilt]] };
  const origin = bodyX([0, 0, 0], hips).hip('left');
  // Shift over the planted shoe and derive hip height from its fixed ankle.
  const x = stance * (.062 * win(i, 0, 15) * (1 - win(i, 21, 41)) + .013 * depth + .084 * win(i, 57, 73) * (1 - lower));
  const z = -.008 - .262 * depth - .025 * Math.sin(Math.PI * win(i, 8, 45));
  const length = reach(TH, SH, lerp(top, 82, depth));
  const y = ground + Math.sqrt(length ** 2 - (x + stance * (hipX - footX)) ** 2 - z ** 2);
  const pelvis = [x, y - origin[1], z - origin[2]], body = bodyX(pelvis, hips);
  function pose(side) {
    const sign = sg(side), H = body.hip(side);
    const flat = [sign * footX, ground, 0];
    let ankle = flat, pitch = 0, toe = 0;
    if (sign !== stance) {
      const start = pad(pitchAtPush * step);
      const from = [sign * footX, start.y + .044 * Math.sin(Math.PI * step),
        lerp(pad(0).z, pad(pitchAtPush).z - .73, step) - start.z];
      const target = add(H, [0, -SH * Math.cos(trail), TH - SH * Math.sin(trail)]);
      // The toe pad stays flat and fixed as the hips start rising (frames 57-63).
      // Carry the heel through the swing before levelling the foot on return.
      pitch = pitchAtPush * back - 7 * drive + 48 * back * lift;
      toe = -pitchAtPush * back;
      if (i <= 101) {
        ankle = lerp(from, target, lift);
        ankle[1] += .05 * Math.sin(Math.PI * lift);
      } else {
        ankle = lerp(target, flat, lower);
        const span = reach(TH, SH, lerp(90 - trail / DEG, top, lower));
        ankle[1] = H[1] - Math.sqrt(span ** 2 - (ankle[0] - H[0]) ** 2 - (ankle[2] - H[2]) ** 2);
      }
    }
    // Intersect the knee circle with the vertical plane through the shoe.
    // Release this constraint near extension so the standing leg can lean.
    const axis = nrm(sub(ankle, H)), L = len(sub(ankle, H));
    const forward = nrm(cross(axis, X)), across = nrm(cross(forward, axis));
    const c = (TH * TH - SH * SH + L * L) / (2 * L);
    const radius = Math.sqrt(TH * TH - c * c);
    const k = win(depth, 0, .45) * (ankle[0] - H[0] - axis[0] * c) / (radius * across[0]);
    const pole = add(H, add(mul(forward, Math.sqrt(1 - k * k)), mul(across, k)));
    return { ankle, pitch, toe, pole, ...arm(body, side, stance, depth, drive) };
  }
  return { pelvis, tilt, work: Math.max(depth, drive), left: pose('left'), right: pose('right') };
}

const cycle = Array.from({ length: duration * 30 }, (_, i) => sample(i % 120, i < 120 ? 1 : -1));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].ankle,
  rot: [[X, t => at(t)[s].pitch]], pole: t => at(t)[s].pole,
});
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => at(t)[s].wrist, pole: t => at(t)[s].elbow,
  finger: t => at(t)[s].finger, normal: [-sg(s), 0, 0], elbowTwist: -25 * sg(s),
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {
  work: t => at(t).work,
  leftPad: t => at(t).left.toe, rightPad: t => at(t).right.toe,
});
export default {
  ...source, id: 'h-reverse-lunge-knee-drive-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'leftPad', right: 'rightPad' } },
  reviewed: false, releaseEligible: false,
};
