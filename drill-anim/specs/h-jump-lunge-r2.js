// Jump lunge. Alternate the lead leg every 1.5 seconds for four switches.
import old from './h-jump-lunge.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add } from './_fb4a-body.mjs';

const J = 1.5, lift = .55, land = .85;
const speed = .5 * 9.81 * (land - lift);
const phase = t => ((t % J) + J) % J;
const clip = t => Math.max(0, Math.min(1, t));
const smooth = u => u * u * (3 - 2 * u);
const turn = t => clip((phase(t) - lift) / (land - lift));
const front = (s, t) => s === (Math.floor(t / J) % 2 ? 'left' : 'right');
const lean = keys([[0, 10], [.2, 10], [lift, 5], [land, 5], [1.25, 10]], J);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const shift = keys([[0, -.022], [.2, -.022], [lift, .023], [land, .023], [1.25, -.022]], J);
const squat = .551, launch = .869;

// Match the vertical velocity at both ends of the airborne parabola.
function ease(u, from, to, seconds, v0, v1) {
  return from + (to - from) * smooth(u) + u * (1 - u) * seconds * (v0 * (1 - u) - v1 * u);
}
function height(t) {
  const a = phase(t);
  if (a < .2 || a > 1.25) return squat;
  if (a < lift) return ease((a - .2) / .35, squat, launch, .35, 0, speed);
  if (a <= land) return launch + .5 * 9.81 * (a - lift) * (land - a);
  return ease((a - land) / .40, launch, squat, .40, -speed, 0);
}
const pelvis = t => [0, height(t), shift(t)];

// One fixed V6 toe joint per support. Both ankles travel only in the air,
// apart from the roll through the forefoot on takeoff and landing.
const x = .095, toeF = .493, toeB = -.395;
const pf = 18, pb = 58;
const fore = keys([[0, 0], [.34, 0], [lift, pf], [land, pf], [1.02, 0]], J);
const rear = keys([[0, 69], [.20, 69], [lift, pb], [land, pb], [1.25, 69]], J);
const airPitch = u => pf + (pb - pf) * smooth(clip((u - .27) / .73));
const fly = (s, t) => front(s, t) ? turn(t) : 1 - turn(t);
function pitch(s, t) {
  const u = fly(s, t);
  return u === 0 ? fore(t) : u === 1 ? rear(t) : airPitch(u);
}
function support(p, toe) {
  const c = Math.cos(p * DEG), s = Math.sin(p * DEG);
  return { y: .02056 + .0640207653 * c + .1457756 * s, z: toe - .1457756 * c + .0640207653 * s };
}
const from = support(pf, toeF), to = support(pb, toeB);
function foot(side) {
  const sign = sg(side);
  function ankle(t) {
    const u = fly(side, t), p = pitch(side, t);
    if (u === 0 || u === 1) {
      const { y, z } = support(p, u ? toeB : toeF);
      return [sign * x, y, z];
    }
    const z = from.z + (to.z - from.z) * smooth(u);
    const y = support(p, 0).y + .075 * Math.sin(Math.PI * u);
    return [sign * x, y, z];
  }
  return {
    mode: 'free', frame: 'world', ankle,
    pole: t => add(ankle(t), [sign * .02, 0, 1]),
    rot: [[[1, 0, 0], t => pitch(side, t)]],
  };
}

function hand(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'hips', palmAt: [sign * .133, 1.109, .033],
    finger: [-sign * .05, -.35, .94], normal: [-sign, 0, 0], poleUp: [sign * .35, 1.1, -.35],
  };
}

// Relax the toe section in flight and flatten it before contact.
const hinge = (s, t) => -pitch(s, t) + 12 * Math.sin(Math.PI * turn(t)) ** 2;
const g = build(6, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {
  down: t => clip((launch - height(t)) / (launch - squat)),
  air: t => turn(t) > 0 && turn(t) < 1 ? 1 : 0,
  hingeL: t => hinge('left', t), hingeR: t => hinge('right', t),
});
export default {
  ...old, id: 'h-jump-lunge-r2', alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hingeL', right: 'hingeR' } }, reviewed: false, releaseEligible: false,
};
