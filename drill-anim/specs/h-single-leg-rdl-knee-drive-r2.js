// Single-leg RDL to knee drive. The swing leg stays clear until after
// the one-second hold. Each five-second half finishes with a side change.
import old from './h-single-leg-rdl-knee-drive.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, TH, SH, UA, FA, reach, bodyX, midJoint } from './_fb4a-body.mjs';

const move = t => Math.floor(t / 5) % 2 ? 'left' : 'right';
const shift = keys([[0, 0], [.05, 0], [.4, 1], [4.75, 1], [4.98, 0]], 5);
const hinge = keys([[0, 0], [.50, 0], [1.70, 1], [2.10, 1], [3.10, 0]], 5);
const drive = keys([[0, 0], [2.10, 0], [3.10, 1], [4.10, 1], [4.65, 0]], 5);
const flex = keys([[0, 0], [2.10, 0], [2.82, 1], [4.10, 1], [4.65, 0]], 5);
const tuck = keys([[0, 0], [.4, 0], [.76, .017], [1.08, 0], [4.1, 0], [4.52, .021], [4.75, 0]], 5);
const lean = t => 3 + 79 * hinge(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });

// Stand with the shoes close together. Once the weight has shifted,
// solve pelvis height from the support leg, keeping its knee unlocked.
const width = .066, floor = .0844, balance = .07;
const hipZ = t => -.145 * hinge(t);
function pelvis(t) {
  const x = balance * shift(t), offset = bodyX([0, 0, 0], hips(t)).hip('left');
  const len = reach(TH, SH, 168 - 9 * hinge(t));
  const y = Math.sqrt(len ** 2 - (x + offset[0] - width) ** 2 - hipZ(t) ** 2);
  return [-sg(move(t)) * x, y + floor - offset[1], hipZ(t) - offset[2]];
}
const hip = (s, t) => bodyX(pelvis(t), hips(t)).hip(s);

// Project the measured leg lengths into the sagittal plane. Match the
// ankle at lift-off before changing the thigh and shin angles separately.
const baseHip = hip('right', .40), d = baseHip[1] - floor;
const scale = Math.sqrt(1 - ((width + baseHip[0]) / (TH + SH)) ** 2);
const upper = TH * scale, lower = SH * scale;
const restThigh = Math.acos((d * d + upper * upper - lower * lower) / (2 * d * upper)) / DEG;
const restShin = Math.acos((d * d + lower * lower - upper * upper) / (2 * d * lower)) / DEG;
const thigh = t => restThigh + (-80 - restThigh) * hinge(t) + (90 - restThigh) * drive(t);
const shin = t => {
  const bend = (restThigh + restShin) * (1 - hinge(t)) + 5 * hinge(t);
  return thigh(t) - bend * (1 - flex(t)) - 90 * flex(t);
};

function foot(side) {
  const x = sg(side) * width;
  const swing = t => move(t) === side && t % 5 > .4 && t % 5 < 4.75;
  function ankle(t) {
    if (!swing(t)) return [x, floor, 0];
    const a = thigh(t) * DEG, b = shin(t) * DEG, p = hip(side, t);
    return [x, p[1] - upper * Math.cos(a) - lower * Math.cos(b) + tuck(t), p[2] + upper * Math.sin(a) + lower * Math.sin(b)];
  }
  function pole(t) {
    const f = swing(t) ? .5 * (thigh(t) + shin(t)) * DEG : 0;
    return add(hip(side, t), [0, Math.sin(f), Math.cos(f)]);
  }
  // The sole turns toward the floor gradually as the heel travels back.
  function pitch(t) {
    if (!swing(t)) return 0;
    const p = -shin(t) - 17;
    return p <= -8 ? 0 : p >= 8 ? p : (p + 8) ** 2 / 32;
  }
  return {
    mode: 'free', frame: 'world', ankle, pole,
    rot: [[[1, 0, 0], pitch]],
  };
}

// Hang the arms below the shoulders in world space throughout the hinge.
function hand(side) {
  const sign = sg(side);
  function state(t) {
    const lat = (12 - 8 * hinge(t)) * DEG;
    const dir = [sign * Math.sin(lat), -Math.cos(lat), 0];
    const shoulder = bodyX(pelvis(t), hips(t)).shoulder(side);
    const wrist = add(shoulder, mul(dir, reach(UA, FA, 171)));
    const pole = add(shoulder, [sign * .20, 0, -1]);
    return { wrist, pole, finger: nrm(sub(wrist, midJoint(shoulder, wrist, UA, FA, pole))) };
  }
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => state(t).wrist, pole: t => state(t).pole, finger: t => state(t).finger, normal: [-sign, 0, 0],
  };
}

const g = build(10, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: t => Math.max(hinge(t), drive(t)) });
export default {
  ...old, id: 'h-single-leg-rdl-knee-drive-r2', alignBendPlanes: true,
  timeline: { duration: 10, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
