// h-bear-to-squat 熊式↔深蹲往返 (Bear to Squat, mat) · fitness-r14 batch 17, lane 2 (qua, 2026-12-06, branch qua/fitness-r14-l2).
// Bear: on all fours, hands under the shoulders, knees under the hips, toes tucked, knees hovering ~3 cm off the mat, arms straight.
// The hips sit back and down while the hands stay planted (arms straight, shoulders slide back behind the hands, heels start to drop),
// then the hands leave the mat and the chest rises while the heels roll down to the whole foot, landing in the bottom of a squat with
// both arms reaching forward - hold 1 s. Lean forward, put the hands back on the same spots, and rock forward into the bear again.
// One rep 6.0 s (bear 0.5, rock back 1.0, sit 1.1, squat hold 1.0, lean and hands down 1.1, rock forward 1.0, bear 0.3); 2 reps = 12 s.
// Closed form on the training-human-v3-armfix rest, no solver. Frame: +Y up, the body faces +Z, +X = body left, floor y = 0.
// Master phase q: 0 bear, 1 rocked back (hands still planted), 2 squat bottom; the way back is the same path in reverse.
// Feet: floor mode, toe tips FIXED (never slide); pitch (toes-down) TUCK -> 0 rolls the foot from the tucked toes onto the whole foot:
// the ankle swings down and back about the toe tip (ankle xz = toe - toeFwd(pitch) along the foot heading). Pelvis from _fr14q
// pelvisTwoLegs (both hips reach their ankles with the phase knee angle at the phase pelvis depth z); knees by IK toward a pole far
// ahead along the foot. Trunk lean while the hands are planted is solved per sample (bisect) so shoulder->wrist = straight-arm
// reach (elbow E); after lift-off the straight arm swings (slerp of its direction) from the planted direction to level forward.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, len, ez, bodyX, bisect, slerpV, midJoint } from './_fb3h-body.mjs';
import { D2R, TH, SH, legLen, kneeDeg } from './_fr14q.mjs';

const DUR = 12, REP = 6;
export const CAL = {
  FX: 0.115, HD: 14, TUCK: 62, E: 176, PALM: 0.030, MAT: 0.006,
  // phase keys: hip-centre height y and depth z, waist flex, foot pitch (lean comes from the arms while planted);
  // bear hip z is solved so the knees hover KH (joint centre; skin ~3 cm off the mat) with the hips over the knees
  KH: 0.064,
  B: { y: null, z: null, w: 0, p: 62 },
  R: { z: 0.30, w: 0, p: 40 },
  S: { k: 48, z: -0.12, w: -8, p: 0, lean: 42 },
  // planted wrists: under the bear shoulders
  HX: 0.19,
};
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// master phase q(t): 0 bear, 1 rocked back, 2 squat
export const qOf = t => { t = loc(t);
  if (t < 3.15) return seg(t, 0.5, 1.5) + seg(t, 1.5, 2.6);
  return 2 - seg(t, 3.6, 4.7) - seg(t, 4.7, 5.7); };
const toeFwd = p => -0.084 * Math.sin(p * D2R) + 0.225 * Math.cos(p * D2R);
const ankH = p => 0.084 * Math.cos(p * D2R) + 0.225 * Math.sin(p * D2R);
const head = s => sg(s) * CAL.HD * D2R;
// toe tips fixed at z = 0, x = +-(FX + toeFwd(0) sin HD)
export const TOE = s => [sg(s) * CAL.FX + Math.sin(head(s)) * toeFwd(0), 0, Math.cos(head(s)) * toeFwd(0)];
const ankle = (s, p) => { const T = TOE(s), f = toeFwd(p); return [T[0] - Math.sin(head(s)) * f, ankH(p), T[2] - Math.cos(head(s)) * f]; };
const lerp = (a, b, u) => a + (b - a) * u;
const key = (q, f) => q <= 1 ? lerp(CAL.B[f], CAL.R[f], q) : lerp(CAL.R[f], CAL.S[f], q - 1);
const pitchOf = q => key(q, 'p');
const hipsOf = lean => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] });
const AR = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.E * D2R));
const HOFF = lean => { const B = bodyX([0, 0, 0], hipsOf(lean)); return mul(add(B.hip('left'), B.hip('right')), 0.5); };
// knee pole: under / ahead of the knee in the bear (knees under the hips), then far ahead along the foot for the squat (knees over the toes)
const POLE_B = s => [sg(s) * 0.13, -1, 0.9], POLE_S = s => { const T = TOE(s); return [T[0] + Math.sin(head(s)) * 2, 0.05, T[2] + Math.cos(head(s)) * 2]; };
const kneePoleQ = (q, s) => { const u = ez(Math.max(0, q - 1)); return add(mul(POLE_B(s), 1 - u), mul(POLE_S(s), u)); };
// bear: knee joint KH over the mat, x halfway between hip and ankle, the hip straight above it
{ const A = ankle('left', CAL.B.p), kx = (0.0815 + A[0]) / 2, kz = A[2] + Math.sqrt(SH * SH - (A[1] - CAL.KH) ** 2 - (A[0] - kx) ** 2);
  CAL.B.y = CAL.KH + Math.sqrt(TH * TH - (kx - 0.0815) ** 2); CAL.B.z = kz; }
// hip height: q <= 1 the knees keep hovering at KH (bisect); q >= 1 the knee angle goes k_R -> k_S and the hip sits on the
// leg-length sphere above the ankle (upper branch)
const hipYk = q => { const z = key(q, 'z'), A = ankle('left', pitchOf(q)), P = kneePoleQ(q, 'left');
  return bisect(y => midJoint([0.0815, y, z], A, TH, SH, P)[1] - CAL.KH, CAL.KH + 0.05, CAL.KH + TH - 1e-4); };
const kneeOfHip = (q, y) => kneeDeg([0.0815, y, key(q, 'z')], ankle('left', pitchOf(q)));
const Y_R = hipYk(1); CAL.R.k = kneeOfHip(1, Y_R);
const hipY = q => { if (q <= 1) return hipYk(q);
  const k = lerp(CAL.R.k, CAL.S.k, ez(q - 1)), z = key(q, 'z'), A = ankle('left', pitchOf(q)), L = legLen(k);
  return A[1] + Math.sqrt(L * L - (z - A[2]) ** 2 - (0.0815 - A[0]) ** 2); };
const pelAt = (q, lean) => sub([0, hipY(q), key(q, 'z')], HOFF(lean));
const waistOf = q => [[[1, 0, 0], key(q, 'w')]];
const shoulderAt = (q, lean, s) => bodyX(pelAt(q, lean), hipsOf(lean), waistOf(q)).shoulder(s);
// bear: lean so the shoulders sit at straight-arm height over the hands; the wrists are under those shoulders
const B_LEAN = bisect(l => shoulderAt(0, l, 'left')[1] - (CAL.PALM + AR), 60, 110);
export const WR = s => { const S = shoulderAt(0, B_LEAN, s); return [sg(s) * CAL.HX, CAL.PALM, S[2]]; };
// planted (q <= 1): lean so the shoulder-wrist distance = AR
const plantedLean = q => bisect(l => len(sub(shoulderAt(q, l, 'left'), WR('left'))) - AR, 30, 115);
const N = 101, LT = Array.from({ length: N }, (_, i) => plantedLean(i / (N - 1)));
const R_LEAN = LT[N - 1];
const leanOf = q => { if (q <= 1) { const x = q * (N - 1), i = Math.min(N - 2, Math.floor(x)); return LT[i] + (LT[i + 1] - LT[i]) * (x - i); }
  return lerp(R_LEAN, CAL.S.lean, ez(q - 1)); };
const pelOf = q => pelAt(q, leanOf(q));
// arm: planted direction at q = 1 -> level forward at q = 2 (straight arm)
const D_R = s => nrm(sub(WR(s), shoulderAt(1, R_LEAN, s)));
const D_S = s => nrm([sg(s) * 0.02, -0.05, 1]);
function arm(q, s) {
  const S = shoulderAt(q, leanOf(q), s);
  if (q <= 1) { const W = WR(s); return { S, W, d: nrm(sub(W, S)), u: 0 }; }
  const u = ez(Math.min(1, (q - 1) / 0.85)), d = slerpV(D_R(s), D_S(s), u);
  return { S, W: add(S, mul(d, AR)), d, u };
}
// palm: flat on the mat (fingers forward, palm down) -> in line with the forward arm, palm down
const handF = (q, s) => { const a = arm(q, s), f = nrm(add(mul([0, 0, 1], 1 - a.u), mul(a.d, a.u)));
  let n = [0, -1, 0]; n = nrm(sub(n, mul(f, dot(n, f)))); return { ...a, f, n, pole: add(a.S, [sg(s) * 0.4, 0.3, -0.3]) }; };
const memo = fn => { const m = new Map(); return (t, s) => { const k = t.toFixed(5) + s; if (!m.has(k)) m.set(k, fn(t, s)); return m.get(k); }; };
const H = memo((t, s) => handF(qOf(t), s));
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(H(t, s).W), finger: t => r4(H(t, s).f), normal: t => r4(H(t, s).n), pole: t => r4(H(t, s).pole) });
const foot = s => ({ mode: 'floor', at: t => { const A = ankle(s, pitchOf(qOf(t))); return r4([A[0], A[2]]); }, heading: sg(s) * CAL.HD,
  pitch: t => +pitchOf(qOf(t)).toFixed(3), pole: t => r4(kneePoleQ(qOf(t), s)) });
const PEL = memo(t => pelOf(qOf(t)));
const P = build(DUR, {
  pelvis: t => r4(PEL(t, '')),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +leanOf(qOf(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +key(qOf(t), 'w').toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { drive: t => qOf(t) / 2 });
// knee joint (IK, as the renderer: hip -> ankle toward the pole) for probes
const kneeAt = (q, s) => { const B = bodyX(pelOf(q), hipsOf(leanOf(q))); return midJoint(B.hip(s), ankle(s, pitchOf(q)), TH, SH, kneePoleQ(q, s)); };
export const probe = { qOf, leanOf, pelOf, arm, kneeAt, ankle, pitchOf, B_LEAN, R_LEAN, WR, AR, shoulderAt, key };
export default {
  id: 'h-bear-to-squat', name: '熊式↔深蹲往返', nameEn: 'Bear to Squat',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'abs', 'deltoids'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.9, 0.25, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftWrist', 'rightWrist'], pad: 0.12, k: 1, drift: 0, at: 3.1, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 530 },
  stillAt: 3.1,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0, 0, 0.3], size: [0.7, 1.6, CAL.MAT] }],
  keyFrames: [0.25, 1.5, 3.1, 4.7],
  qa: { pins: [{ c: 'handL', when: [[0, 1.5], [4.7, 7.5], [10.7, 12]] }, { c: 'handR', when: [[0, 1.5], [4.7, 7.5], [10.7, 12]] }],
    allowContact: ['handL|mat', 'handR|mat', 'footL|mat', 'footR|mat'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
