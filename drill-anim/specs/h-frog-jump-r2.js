// Frog jump in place. Two three-second repetitions on the V6 forefeet.
import old from './h-frog-jump.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, bodyX, TH, SH, UA, FA, reach, midJoint } from './_fb4a-body.mjs';

const lift = .85, land = 1.40;
const phase = t => ((t % 3) + 3) % 3;
const pitch = keys([[0, 0], [.57, 0], [lift, 33], [land, 33], [1.56, 0]], 3);
const release = keys([[0, 0], [lift, 0], [.98, 1], [1.27, 1], [land, 0]], 3);
const lean = keys([[0, 52], [.45, 52], [.88, 4], [1.05, 2], [1.20, 2], [land, 4], [1.66, 30], [2.30, 52]], 3);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const hipOffset = t => bodyX([0, 0, 0], hips(t)).hip('left');
const heading = 39, sx = Math.sin(heading * DEG), cz = Math.cos(heading * DEG);

// Ground ankle position for a fixed toe joint. At contact the shoe bends
// through the forefoot instead of balancing on the very tip of the shoe.
function support(t) {
  const p = pitch(t) * DEG, c = Math.cos(p), s = Math.sin(p);
  const step = .1457756 * (1 - c) + .0640207653 * s;
  return [.24 + step * sx, .02056 + .0640207653 * c + .1457756 * s, step * cz];
}
const z = support(lift)[2] + .01;
const hipZ = keys([[0, -.13], [.45, -.13], [lift, z], [land, z], [1.68, -.076], [2.30, -.13]], 3);

// Straighten just after takeoff, then soften the knees before contact.
function legHeight(t) {
  const a = phase(t), u = Math.max(0, Math.min(1, (a - lift) / .095, (land - a) / .095));
  const angle = 136 + 40 * (.52 * u + .48 * u * u * (3 - 2 * u));
  const [x, , forward] = support(t);
  return Math.sqrt(reach(TH, SH, angle) ** 2 - (x - hipOffset(t)[0]) ** 2 - (forward - hipZ(t)) ** 2);
}
const launchHeight = legHeight(lift) + support(lift)[1] - hipOffset(lift)[1];
const squat = .366;

// Hermite endpoints are in metres and metres/second. The pelvis follows
// a ballistic arc in the air and slows through two stages of knee flexion.
function ease(u, from, to, seconds, v0, v1) {
  return from + (to - from) * u * u * (3 - 2 * u) + u * (1 - u) * seconds * (v0 * (1 - u) - v1 * u);
}
function height(t) {
  const a = phase(t);
  if (a < .45 || a > 2.30) return squat;
  if (a < lift) return ease((a - .45) / .4, squat, launchHeight, .4, 0, 2.13);
  if (a <= land) return launchHeight + .5 * 9.81 * (a - lift) * (land - a);
  if (a < 1.60) return ease((a - land) / .2, launchHeight, .62, .2, -1.85, -.8);
  return ease((a - 1.60) / .7, .62, squat, .7, -.8, 0);
}
const pelvis = t => [0, height(t), hipZ(t) - hipOffset(t)[2]];

function foot(side) {
  const sign = sg(side);
  function ankle(t) {
    const [x, floorY, z] = support(t), a = phase(t);
    const y = a > lift && a < land ? height(t) + hipOffset(t)[1] - legHeight(t) : floorY;
    return [sign * x, y, z];
  }
  return {
    mode: 'free', frame: 'world', ankle,
    pole: t => add(ankle(t), [sign * (sx + .18), 0, cz]),
    rot: [[[1, 0, 0], t => pitch(t) - 14 * release(t)], [[0, 1, 0], sign * heading]],
  };
}

// Rotate the elbow pole with the entire arm to avoid a pole flip as it
// passes shoulder height. In the squat, fingertips land between the shoes.
const swing = keys([[0, 0], [.45, 0], [1.04, 1], [1.24, 1], [2.30, 0]], 3);
function hand(side) {
  const sign = sg(side);
  function at(t) {
    const u = swing(t), p = (-3 + 173 * u) * DEG, lat = (-10 + 18 * u) * DEG;
    const dir = [sign * Math.sin(lat), -Math.cos(p) * Math.cos(lat), Math.sin(p) * Math.cos(lat)];
    const shoulder = bodyX(pelvis(t), hips(t)).shoulder(side);
    const wrist = add(shoulder, mul(dir, reach(UA, FA, 161 + 14 * u)));
    const pole = add(shoulder, [0, -Math.sin(p), -Math.cos(p)]);
    return { wrist, pole, finger: nrm(sub(wrist, midJoint(shoulder, wrist, UA, FA, pole))) };
  }
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => at(t).wrist, pole: t => at(t).pole, finger: t => at(t).finger, normal: [-sign, 0, 0],
  };
}

const g = build(6, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { jump: old.timeline.tracks.jump, hinge: t => -pitch(t) * (1 - release(t)) });
export default {
  ...old, id: 'h-frog-jump-r2', alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } }, reviewed: false, releaseEligible: false,
};
