// Forearm-supported fish. Keep the original gentle head extension and the head off the mat.
// Solve each elbow at mat height and keep the palm in line with the forearm under the hip.
import previous from './h-fish-pose.js';
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const CAL = { PY: 0.172, HP: 37.5, WE: 30, WX: -0.045, WZ: 0.11, EY: 0.0465, KNEE: 178, AY: 0.0725, AZ: 0.06, TOE: 20 };
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -CAL.HP]] };
const P0 = [0, CAL.PY, 0];
const B = bodyX(P0, hips, [[[0, 0, 1], CAL.WE]]);
const sz = s => (s === 'left' ? -1 : 1);                       // body left = -Z
function elbow(S, W, y) {
  const r1 = Math.sqrt(UA * UA - (S[1] - y) ** 2), r2 = Math.sqrt(FA * FA - (W[1] - y) ** 2);
  const c1 = [S[0], S[2]], c2 = [W[0], W[2]], d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  if (!(d < r1 + r2 && d > Math.abs(r1 - r2))) throw Error('h-fish-pose: elbow out of reach');
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a), ux = (c2[0] - c1[0]) / d, uz = (c2[1] - c1[1]) / d;
  const px = c1[0] + a * ux, pz = c1[1] + a * uz, A = [px + h * uz, y, pz - h * ux], Bq = [px - h * uz, y, pz + h * ux];
  return Math.abs(A[2]) > Math.abs(Bq[2]) ? A : Bq;
}
const ARM = {};
for (const s of ['left', 'right']) {
  const S = B.shoulder(s), W = [CAL.WX, s === 'left' ? 0.02973 : 0.02897, sz(s) * CAL.WZ], E = elbow(S, W, CAL.EY);
  ARM[s] = { W, pole: add(E, mul(sub(E, mul(add(S, W), 0.5)), 2)) };
}
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: ARM[s].W, finger: [1, 0, sz(s) * -0.36], normal: [0, -1, 0],
  pole: r4(ARM[s].pole), elbowTwist: sz(s) * -70,
});
const LEG = reach(TH, SH, CAL.KNEE);
const foot = s => {
  const H = B.hip(s), dy = H[1] - CAL.AY, dz = sz(s) * CAL.AZ - H[2];
  const A = [H[0] + Math.sqrt(LEG * LEG - dy * dy - dz * dz), CAL.AY, sz(s) * CAL.AZ];
  return { mode: 'free', frame: 'world', ankle: r4(A), rot: [[[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], -CAL.TOE]],
    pole: r4(add(mul(add(H, A), 0.5), [0, 0.6, sz(s) * 0.03])) };
};
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist: [[[0, 0, 1], CAL.WE]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  ...previous, id: 'h-fish-pose-r2', revisionOf: previous.id, breath: 0,
  alignBendPlanes: true,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  reviewed: false, userAccepted: false, releaseEligible: false,
};
