// h-pilates-double-leg-stretch 普拉提双腿伸展 (Pilates double leg stretch) · fitness-r14 batch 11 (qua, 2026-12-06, branch qua/fitness-r14).
// Lying on the back on a mat, head and shoulders curled up off the mat, knees drawn in to the chest, hands on the shins. Reach both arms
// back past the ears on a diagonal up and overhead while both legs press out on a diagonal about 45 deg up (knees and elbows >= 172 deg),
// then sweep the straight arms wide round the sides and back to the shins as the knees draw back in. Low back stays on the mat, the
// head and shoulders stay curled up the whole time. 2 reps x 4.0 s = 8 s: 0.4 tuck, 1.0 reach out, 0.4 hold long, 1.6 circle the arms
// and draw the knees in, 0.6 tuck.
// Body: supine frame of o-bicycle-crunch (head -X, face +Y, body left -Z; _home-armfix-r1 build, no solver), the curl = chest waist
// rotation CURL deg about world Z, kept constant. Legs: 'free' feet in the hips frame from leg(side, hip flexion, knee flexion), knee
// pole at the knee point (as o-bicycle-crunch), foot pointed (rot about world Z = -(hip - knee) - PT). Arms closed form in WORLD
// coordinates from the curled shoulders (_fr14q bodyX): the arm direction is slerped through keyframes (tuck: toward the hand-on-shin
// point; long: back past the ears on the diagonal; sweep: out to the side), the shoulder->wrist reach goes from the bent tuck length to
// the straight-arm length, and in the tuck the palm skin point is put on the outer front of the shin.
import { build, leg, sg, r4, UA, FA, REST } from './_home-armfix-r1.mjs';
import { bodyX, add, sub, mul, nrm, dot, cross, len, midJoint } from './_fr14q.mjs';
import { ez, slerpV } from './_fb3h-body.mjs';

const DUR = 8, REP = 4, D2R = Math.PI / 180;
export const CAL = { CURL: -42, PY: 0.144, HIP0: 96, KNEE0: 125, HIP1: 46, KNEE1: 5, PT: 30,
  SHIN_Q: 0.32, SHIN_OUT: 0.049, PALM_F: 0.067, PALM_N: 0.030, ELB: 175,
  LONG: [-0.70, 0.62, 0.20], SWEEP: [-0.05, 0.20, 1], ETW: 17, ETK: 0.16, ABD0: 16, ABD1: 2, OUT_LAT: 0.85 };
const loc = t => ((t % REP) + REP) % REP;
const seg = (u, a, b) => ez((u - a) / (b - a));
// legs: e = 0 tucked, 1 long
export const eOf = t => { const u = loc(t); return u < 1.6 ? seg(u, 0.4, 1.4) : 1 - seg(u, 1.8, 3.4); };
// arms: phase along the path, 0 = on the shins, 1 = long overhead, 2 = out to the side, 3 = back on the shins
export const aOf = t => { const u = loc(t); return u < 1.6 ? seg(u, 0.4, 1.4) : u < 3.4 ? 1 + 2 * seg(u, 1.8, 3.4) : 0; };
const hips = { up: [-1, 0, 0], front: [0, 1, 0] };
const waist = [[[0, 0, 1], CAL.CURL]];
const P0 = [0, CAL.PY, 0];
const B = bodyX(P0, hips, waist);
const HIP = t => CAL.HIP0 + (CAL.HIP1 - CAL.HIP0) * eOf(t), KNEE = t => CAL.KNEE0 + (CAL.KNEE1 - CAL.KNEE0) * eOf(t);
const ABD = t => CAL.ABD0 + (CAL.ABD1 - CAL.ABD0) * eOf(t);
const legAt = (s, t) => leg(s, HIP(t), KNEE(t), [[[0, 1, 0], sg(s) * ABD(t)]]);
const restW = p => add(P0, [-(p[1] - REST.pelvis[1]), p[2] - REST.pelvis[2], -(p[0] - REST.pelvis[0])]);   // hips frame (rest) -> world
const foot = s => ({ mode: 'free', frame: 'hips', ankle: t => legAt(s, t).ankle, poleLow: t => legAt(s, t).knee,
  rot: [[[0, 0, 1], t => +(-(HIP(t) - KNEE(t)) - CAL.PT).toFixed(3)]] });
const AR = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
// hand on the shin in the tuck (world): palm point SHIN_Q of the way knee -> ankle, SHIN_OUT out from the shin axis (outer front)
function shinGrip(s, t) {
  const L = legAt(s, t), K = restW(L.knee), A = restW(L.ankle), ax = nrm(sub(A, K));
  const lat = [0, 0, -sg(s)];                                              // body left = -Z
  const up = [0, 1, 0];
  let out = nrm(add(mul(lat, CAL.OUT_LAT), mul(up, 1 - CAL.OUT_LAT))); out = nrm(sub(out, mul(ax, dot(out, ax))));
  const PP = add(add(K, mul(sub(A, K), CAL.SHIN_Q)), mul(out, CAL.SHIN_OUT));
  const n = mul(out, -1), f = ax;
  const W = sub(sub(PP, mul(f, CAL.PALM_F)), mul(n, CAL.PALM_N));
  return { W, n, f };
}
const mirZ = (v, s) => [v[0], v[1], -sg(s) * v[2]];                        // CAL dirs are given for the left arm (+lateral = -Z)
function armAt(s, t) {
  const S = B.shoulder(s), p = aOf(t), g0 = shinGrip(s, t);
  const d0 = nrm(sub(g0.W, S)), r0 = len(sub(g0.W, S));
  const dL = nrm(mirZ(CAL.LONG, s)), dS = nrm(mirZ(CAL.SWEEP, s));
  let d, r, n, f;
  if (p <= 1) { d = slerpV(d0, dL, p); r = r0 + (AR - r0) * p; }
  else if (p <= 2) { d = slerpV(dL, dS, p - 1); r = AR; }
  else { d = slerpV(dS, d0, p - 2); r = AR + (r0 - AR) * (p - 2); }
  r = Math.min(r, AR);
  const W = add(S, mul(d, r));
  // palm: on the shin in the tuck, facing in/down along the reach otherwise
  const nFree = nrm(sub([0, -0.3, sg(s) * 1], mul(d, dot([0, -0.3, sg(s) * 1], d))));
  const k = p <= 1 ? p : p >= 2 ? 3 - p : 1;
  n = nrm(slerpV(g0.n, nFree, Math.min(1, k * 1.5)));
  f = nrm(slerpV(g0.f, d, Math.min(1, k * 1.5)));
  f = nrm(sub(f, mul(n, dot(f, n))));
  const pole = add(S, add(mul(d, r * 0.5), mul(nrm(add([0, 0.8, 0], [0, 0, -sg(s) * 0.6])), 0.3)));
  const etw = CAL.ETW * Math.exp(-k / CAL.ETK);
  return { S, W, n, f, pole, r, etw };
}
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(armAt(s, t).W), finger: t => r4(armAt(s, t).f), normal: t => r4(armAt(s, t).n),
  pole: t => r4(armAt(s, t).pole), ...(CAL.ETW ? { elbowTwist: t => +(sg(s) * armAt(s, t).etw).toFixed(3) } : {}) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: eOf });
export const probe = { eOf, aOf, armAt, shinGrip, legAt, B, AR, restW };
export default {
  id: 'h-pilates-double-leg-stretch', name: '普拉提双腿伸展', nameEn: 'Pilates Double Leg Stretch',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'reach', pulseBase: 0.35 },
  camera: { dir: [0.3, 0.6, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.14, k: 1, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 530 },
  stillAt: 1.6,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.06, 0, 0], size: [1.86, 0.82, 0.006] }],
  keyFrames: [0.2, 1.0, 1.6, 2.6],
  qa: { pins: [], straight: [{ j: 'knee.left', min: 172, when: 'params.reach>0.999' }, { j: 'knee.right', min: 172, when: 'params.reach>0.999' }],
    allowContact: ['handL|shinL', 'handR|shinR', 'thighL|thighR', 'shinL|shinR', 'footL|footR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
