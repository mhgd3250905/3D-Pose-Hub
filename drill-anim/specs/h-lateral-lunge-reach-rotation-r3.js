// Alternate right then left, five seconds per side. Solve the stance first,
// then place the supporting wrist so both arms line up through the shoulders.
import source from './h-lateral-lunge-reach-rotation.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, REST, sg, add, sub, mul, nrm, len, cross, bisect, reach, bodyX, rotV, slerpV } from './_fb4a-body.mjs';

const X = [1, 0, 0], Y = [0, 1, 0], behind = [0, 0, -1];
const { duration } = source.timeline, half = duration / 2;
const depth = keys([[0, 0], [.3, 0], [1.8, 1], [4.1, 1], [4.9, 0]], half);
const opening = keys([[0, 0], [1.8, 0], [2.5, 1], [3.7, 1], [4.1, 0]], half);
const lift = keys([[0, 0], [.83, 0], [2.5, 1], [3.7, 1], [4.9, 0]], half);
const mirror = ([x, y, z], g) => [x * g, y, z];

// The straight leg sets the hip height. At depth, solve for the travel of
// the other knee along the shoe centreline, with its thigh nearly level.
const hipX = REST.hip('left')[0], width = .52, inset = width - hipX;
const back = .20, yaw = 16, slope = 10 * DEG, top = 171;
const leg = reach(TH, SH, top), arm = reach(UA, FA, 172);
const ankle = [width, .084171, 0];
const rise = t => Math.sqrt(SH ** 2 - t ** 2);
const shift = t => Math.sqrt(leg ** 2 - back ** 2 - (rise(t) + TH * Math.sin(slope)) ** 2) - inset;
const forward = t => t * Math.cos(yaw * DEG);
const outward = t => t * Math.sin(yaw * DEG);
const travel = bisect(t => Math.hypot(inset - shift(t) + outward(t), back + forward(t)) - TH * Math.cos(slope), .05, .29);
const targetKnee = add(ankle, [outward(travel), rise(travel), forward(travel)]);
const lowLength2 = leg ** 2 - 4 * inset * shift(travel);
const bottom = Math.acos((TH ** 2 + SH ** 2 - lowLength2) / (2 * TH * SH)) / DEG;

function body(u, pitch, turn, g = -1) {
  const active = g < 0 ? 'right' : 'left', other = g < 0 ? 'left' : 'right';
  const bent = reach(TH, SH, top + (bottom - top) * u);
  const x = (leg ** 2 - bent ** 2) / (4 * inset), z = .003 - (.003 + back) * u;
  const hip = [g * (x + hipX), ankle[1] + Math.sqrt(leg ** 2 - (x + inset) ** 2 - z ** 2), z];
  const lean = 62 * u, axis = rotV(Y, X, lean);
  const pelvis = sub(hip, rotV(sub(REST.hip(active), REST.pelvis), X, lean));
  const hips = { up: Y, front: [0, 0, 1], rot: [[X, lean]] };
  const waist = [[axis, -g * turn], [X, pitch - lean]];
  const b = bodyX(pelvis, hips, waist);
  const low = b.shoulder(active), high = b.shoulder(other);
  return { pelvis, lean, axis, twist: -g * turn, flex: pitch - lean, b, low, high, line: nrm(sub(high, low)) };
}

// Keep the wrist fixed on the floor inside the foot through the entire
// turn. Adjust trunk pitch to keep both elbows just short of straight.
const first = 50, full = 83, wristY = .02965;
const peak = body(1, bisect(p => {
  const { low, line } = body(1, p, full);
  return low[1] - line[1] * arm - wristY;
}, 60, 92), full);
const plant = sub(peak.low, mul(peak.line, arm));
const supportedPitch = turn => bisect(p => len(sub(body(1, p, turn).low, plant)) - arm, 68, 104);
const startPitch = supportedPitch(first);
const hanging = sign => nrm([sign * .22, -1, .27]);

function sample(t) {
  const time = t % half, g = t < half ? -1 : 1;
  const u = depth(time), r = opening(time), turn = first * u + (full - first) * r;
  const h = body(u, u < 1 ? startPitch * u : supportedPitch(turn), turn, g);
  const down = slerpV(hanging(g), nrm(sub(mirror(plant, -g), h.low)), u);
  const up = mirror(slerpV(hanging(1), peak.line, lift(time)), -g);
  const lowArm = {
    wrist: add(h.low, mul(down, arm)), pole: add(h.low, rotV(behind, Y, -g * 60 * u)),
    finger: slerpV(hanging(g), nrm([g * .17, 0, 1]), Math.min(1, 1.1 * u)),
    normal: slerpV(nrm(mul(cross(behind, hanging(g)), g)), [0, -1, 0], u),
  };
  const highArm = {
    wrist: add(h.high, mul(up, arm)), pole: add(h.high, behind),
    finger: up, normal: nrm(mul(cross(behind, up), -g)),
  };
  const pose = { ...h, u, r };
  for (const side of ['left', 'right']) {
    const sign = sg(side), hip = h.b.hip(side), foot = mirror(ankle, sign);
    const axis = nrm(sub(foot, hip)), length = len(sub(foot, hip));
    const center = add(hip, mul(axis, (TH ** 2 - SH ** 2 + length ** 2) / (2 * length)));
    const guide = nrm(sub(mirror(targetKnee, sign), center));
    const alongFoot = nrm(cross(axis, rotV(X, Y, sign * yaw)));
    const steer = sign === g ? u * (2 - u) : 0;
    const pole = add(hip, add(mul(alongFoot, 1 - steer), mul(guide, steer)));
    pose[side] = { pole, hand: sign === g ? lowArm : highArm };
  }
  return pose;
}
const poses = Array.from({ length: duration * 30 }, (_, i) => sample(i / 30));
const at = t => poses[Math.round(t * 30) % poses.length];
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => at(t)[s].hand.wrist, pole: t => at(t)[s].hand.pole,
  finger: t => at(t)[s].hand.finger, normal: t => at(t)[s].hand.normal,
});
const foot = s => ({
  mode: 'floor', at: [sg(s) * width, 0], heading: sg(s) * yaw, pitch: 0, lift: .00015,
  pole: t => at(t)[s].pole,
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: [0, 0, 1], rot: [[X, t => at(t).lean]] },
  chest: { waist: [[t => at(t).axis, t => at(t).twist], [X, t => at(t).flex]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lunge: t => at(t).u, turn: t => at(t).r });
export default {
  ...source, id: 'h-lateral-lunge-reach-rotation-r3', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
