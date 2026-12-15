// Alternating crab reaches. Leave each supporting palm and foot pinned.
// Keep hip height and the return marks identical on both sides.
import original from './h-crab-toe-touch.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, add, sub, mul, nrm, len, dot, TH, SH, UA, FA, reach, bisect, rotV, ez } from './_fb3h-body.mjs';

const D = 10, rad = Math.PI / 180;
const x = [1, 0, 0], z = [0, 0, 1];
const y = [0, 1, 0];
// World +Z is the right side. Hips are level with the supporting knee.
const sx = .443;
const dz = (.105 - .081543) / 2;
const sy = .08418 + Math.sqrt(SH ** 2 - dz ** 2);
const hip = sign => [sx, sy, sign * .081543];
const rise = t => keys([[0, 0], [t, 0], [t + 2, 1], [t + 2.5, 1], [t + 4.5, 0]], D);
const right = rise(.4), left = rise(5.4);
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[z, -2.48]] };
const pelvis = sub(hip(1), bodyX([0, 0, 0], hips).hip('right'));
const wrist = sign => [.010, sign > 0 ? .02897 : .02973, sign * .206];
const shoulder = (sign, curl = 0, twist = 0) =>
  bodyX(pelvis, hips, [[z, -curl], [x, twist]]).shoulder(sign > 0 ? 'right' : 'left');
const span = sign => len(sub(shoulder(sign), wrist(sign)));
const floor = sign => {
  const W = wrist(sign);
  return { W, finger: x, normal: [0, -1, 0], pole: [-.31, .22, sign * .233] };
};
// Extend early, then kick on a slight diagonal. Rotate the shoe with the
// shin to keep the ankle neutral, even above vertical.
function leg(sign, u) {
  const extend = ez(u / .61);
  const thigh = 106 * u;
  const shin = thigh - 90 + 84 * extend;
  const roll = -sign * 6 * u;
  const side = sign * dz * (1 - u);
  function link(length, angle) {
    const r = Math.sqrt(length ** 2 - side ** 2);
    return rotV([r * Math.cos(angle * rad), r * Math.sin(angle * rad), side], x, roll);
  }
  const K = add(hip(sign), link(TH, thigh));
  const A = add(K, link(SH, shin));
  return { K, A, roll, incline: shin + 90 };
}
// Curl just enough to keep the shoulder-to-palm span of the supporting arm.
function trunk(sign, u) {
  const twist = sign * 34 * u;
  const curl = u === 0 ? 0 : bisect(a =>
    len(sub(shoulder(sign, a, twist), wrist(sign))) - span(sign), -5, 48);
  return { curl, twist, S: shoulder(-sign, curl, twist), support: shoulder(sign, curl, twist) };
}
// The free arm swings outside the trunk, then meets the edge of the shoe.
// The two finger meshes differ slightly at the tip.
function arm(sign, u, S) {
  const side = sign < 0 ? -.033 : -.0315;
  const planted = floor(sign);
  if (!u) return planted;
  const delta = sub(planted.W, shoulder(sign));
  const a = Math.atan2(delta[1], delta[0]) * (1 - u) + 82 * rad * u;
  const spread = .40 * Math.sin(Math.PI * u) + .018093 * (1 - u) / span(sign) - side * u;
  const d = nrm([Math.cos(a), Math.sin(a), sign * spread]);
  const W = add(S, mul(d, span(sign) + (reach(UA, FA, 173) - span(sign)) * u));
  const angle = rad * 86 * u ** 1.25;
  const finger = nrm([Math.cos(angle), Math.sin(angle), -sign * .085 * u]);
  const m = [0, -Math.cos(u * Math.PI / 2), -sign * Math.sin(u * Math.PI / 2)];
  const normal = nrm(sub(m, mul(finger, dot(m, finger))));
  const pole = add(S, [-.30 * Math.cos(u * Math.PI), -.29, sign * (.045 + .215 * u)]);
  return { W, finger, normal, pole };
}
function sample(t) {
  const r = right(t), l = left(t);
  const body = trunk(r > 0 ? 1 : -1, r + l);
  return { ...body, left: arm(-1, r, body.S), right: arm(1, l, body.S) };
}
const cycle = Array.from({ length: 300 }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = (sign, phase) => ({
  mode: 'free', frame: 'world', ankle: t => leg(sign, phase(t)).A,
  pole: t => leg(sign, phase(t)).K,
  rot: [[y, 90], [z, t => leg(sign, phase(t)).incline], [x, t => leg(sign, phase(t)).roll]],
});
const hand = (sign, side, phase) => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => at(t)[side].W, pole: t => at(t)[side].pole,
  finger: t => at(t)[side].finger, normal: t => at(t)[side].normal,
  upperArmTwist: t => -sign * (74 - 144 * phase(t)),
  elbowTwist: t => -sign * (123 - 224 * phase(t) - 24 * Math.sin(Math.PI * phase(t))),
});
const motion = build(D, {
  pelvis, hips,
  chest: { waist: [[z, t => -at(t).curl], [x, t => at(t).twist]] },
  hands: { left: hand(-1, 'left', right), right: hand(1, 'right', left) },
  feet: { left: foot(-1, left), right: foot(1, right) },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: () => 1, reachA: right, reachB: left });
export default {
  ...original, id: 'h-crab-toe-touch-r2', revisionOf: original.id,
  v5: { ...original.v5, headFlexDeg: 8 },
  timeline: { duration: D, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  qa: { ...original.qa, allowContact: ['handL|footR', 'handR|footL'] },
};
