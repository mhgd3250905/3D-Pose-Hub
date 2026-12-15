// Ten one-second steps on the original mat. The leading hand and foot
// move as one pair. Transfer weight before bringing the other pair across.
import original from './h-lateral-plank-walk.js';
import { build } from '../lib/home-anim.mjs';
import { bodyX, reach, win, TH, SH, UA, FA } from './_fb4a-body.mjs';

const duration = 10, stride = .48 / 5;

const hips = roll => ({ up: [-1, 0, 0], front: [0, -1, 0],
  rot: [[[1, 0, 0], roll], [[0, 0, 1], -14.15]] });

function frame(t) {
  const k = Math.floor(t) % duration, dir = k < 5 ? -1 : 1;
  const half = t % 1 < .5 ? 0 : 1;
  const swing = half ? -dir : dir;
  const f = Math.round(t * 30) % 15;
  const lift = Math.sin(Math.PI * Math.max(0, Math.min(1, (f - 1) / 13))) ** 2;
  const base = -stride * Math.min(k, duration - k);
  const moving = base + dir * stride * win(f, 3, 12);
  const fixed = base + dir * stride * half;
  const z = (moving + fixed) / 2 - swing * .014 * lift;
  const roll = -swing * 4 * lift;
  const body = bodyX([0, 0, z], hips(roll));
  const pair = (sign, side) => {
    const airborne = sign === swing, h = airborne ? lift : 0;
    const shift = airborne ? moving : fixed;
    const [sx, sy, sz] = body.shoulder(side), [hx, hy, hz] = body.hip(side);
    const wx = -.015, wz = shift + sign * .2;
    const az = shift + sign * .091, ay = .17693 + .036 * h;
    const twist = sign * 49 - 170 * (wz - sz - sign * .012);
    return { sign, h, wx, wz, ay, az, sx, sy, sz, hx, hy, hz, twist };
  };
  const left = pair(1, 'left'), right = pair(-1, 'right');
  const support = swing === 1 ? right : left;
  // Solve from the planted side. Roll just enough to clear the mat with
  // the moving arm extended, allowing the free ankle to follow a short arc.
  const armY = (a, x) => Math.sqrt(reach(UA, FA, 175 - 2 * a.h) ** 2 - (x + a.sx - a.wx) ** 2 - (a.sz - a.wz) ** 2);
  const legX = (a, y) => Math.sqrt(reach(TH, SH, 175 - 3 * a.h) ** 2 - (y + a.hy - a.ay) ** 2 - (a.hz - a.az) ** 2);
  let x = .39, y;
  for (let n = 0; n < 5; n++) {
    y = .02975 + armY(support, x) - support.sy;
    x = 1.224 - support.hx - legX(support, y);
  }
  for (const a of [left, right]) {
    a.wrist = [a.wx, y + a.sy - armY(a, x), a.wz];
    a.ankle = [x + a.hx + legX(a, y), a.ay, a.az];
  }
  return { pelvis: [x, y, z], roll, lift, left, right };
}

const poses = Array.from({ length: duration * 30 }, (_, i) => frame(i / 30));
const at = t => poses[Math.round(t * 30) % poses.length];
const hand = side => ({
  mode: 'free', frame: 'world', wrist: t => at(t)[side].wrist,
  finger: [-1, side === 'left' ? 0 : -.009, 0], normal: [0, -1, 0], relax: 0,
  elbowTwist: t => at(t)[side].twist,
  pole: t => [.32, .29, at(t)[side].wz + .16 * at(t)[side].sign],
});
const foot = side => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[side].ankle,
  rot: [[[1, 0, 0], 56], [[0, 1, 0], -90]],
  pole: t => [.79, -.38, (at(t)[side].az + at(t)[side].hz) / 2],
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).roll),
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { step: t => at(t).lift, leftPad: t => -56 + 7 * at(t).left.h, rightPad: t => -56 + 7 * at(t).right.h });
export default {
  ...original, id: 'h-lateral-plank-walk-r2', revisionOf: original.id,
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration, tracks: motion.tracks },
  alignBendPlanes: true, v6: { forefoot: { left: 'leftPad', right: 'rightPad' } },
  keyFrames: [0, .27, .73, 5, 5.27, 5.73], stillAt: 5,
  reviewed: false, userAccepted: false, releaseEligible: false,
};
