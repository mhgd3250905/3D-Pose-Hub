// One right and one left step. Keep lfx1's lateral distance, contact times
// and 10 s loop. Bring the hips across as the stepping knee bends.
import old from './h-lateral-step-lunge-lfx1.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, bodyX, UA, FA, reach, midJoint } from './_fb4a-body.mjs';

const stride = .442;
const lead = t => Math.floor(t / 5) % 2 ? 'left' : 'right';
const step = keys([[0, 0], [.7, 0], [1.3, 1], [3.85, 1], [4.5, 0]], 5);
const lift = keys([[0, 0], [.40, 0], [.82, .05], [1.20, .05], [1.60, 0], [3.6, 0], [4.00, .05], [4.38, .05], [4.8, 0]], 5);
const down = keys([[0, 0], [.74, 0], [2.5, 1], [2.9, 1], [4.55, 0]], 5);

// The hips descend continuously from the side step to the bottom hold.
const shift = keys([[0, 0], [.40, -.08], [.45, -.08], [2.5, .46], [2.9, .46], [4.55, -.08], [4.78, -.08]], 5);
const rise = keys([[0, .956], [.43, .949], [.74, .949], [1.6, .819], [2.5, .774], [2.9, .774], [3.6, .819], [4.39, .949], [4.78, .949]], 5);
const lean = t => 3 + 30 * down(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const floor = .0844;
function pelvis(t) {
  const x = shift(t), z = -.163 * down(t), off = bodyX([0, 0, 0], hips(t)).hip('left');
  return [sg(lead(t)) * x, rise(t), z - off[2]];
}

// Each sole faces forward throughout. Move sideways only above the floor.
function foot(side) {
  const sign = sg(side), active = t => lead(t) === side;
  const raise = t => active(t) ? lift(t) : 0;
  const ankle = t => [sign * (.1 + (active(t) ? stride * step(t) : 0)), floor + raise(t), 0];
  // Follow the travelling foot; remove the lateral bias as the hip
  // arrives over the ankle and the opposite leg straightens.
  const outward = t => active(t) ? sign * .64 * step(t) * (1 - down(t)) : 0;
  return {
    mode: 'free', frame: 'world', ankle,
    pole: t => add(ankle(t), [outward(t), 0, 1]),
  };
}

// Keep the palms facing in and carry each hand clear of the stepping thigh.
function hand(side) {
  const sign = sg(side);
  function state(t) {
    const u = down(t), p = (12 + 29 * u) * DEG, lat = (14 - 6 * u) * DEG;
    const dir = [sign * Math.sin(lat), -Math.cos(p) * Math.cos(lat), Math.sin(p) * Math.cos(lat)];
    const shoulder = bodyX(pelvis(t), hips(t)).shoulder(side);
    const wrist = add(shoulder, mul(dir, reach(UA, FA, 160)));
    const pole = add(shoulder, [sign * .15, -Math.sin(p), -Math.cos(p)]);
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
}, { down, step, liftL: t => lead(t) === 'left' ? lift(t) : 0, liftR: t => lead(t) === 'right' ? lift(t) : 0 });
export default {
  ...old, id: 'h-lateral-step-lunge-r2', revisionOf: old.id, alignBendPlanes: true,
  timeline: { duration: 10, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
