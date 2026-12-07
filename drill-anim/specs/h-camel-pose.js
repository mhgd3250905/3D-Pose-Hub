// h-camel-pose 跪姿骆驼式 (kneeling camel pose, bodyweight) · fitness-b5 (Hark, 2026-12-04, branch qua/fitness-b5-hark).
// Tall kneeling on the mat, knees hip-width, toes tucked under (heels up, deltoids-C kneeling foot), arms by the sides. Push the hips
// forward over the knees, lift the chest and lean back, the upper back arching; reach both hands back and rest the palms on the heels
// (fingers pointing down). The head goes with the chest: no extra tilt of the head back, the neck stays in line with the upper back.
// Hold, then come back up the same way (chest first, hands off the heels, hips back over the knees). Tempo: back 2.5 s, hold 3 s,
// up 2.5 s, 1 s tall kneeling; one rep in 9 s.
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors the engine body() maths): knees are fixed world points; each
// thigh is a rigid line from its knee tilted forward by PHI (hips forward), the pelvis tilts back by TP and the trunk extends at the
// waist by W; the pelvis position is solved so the hip joints sit one thigh length over the knees. W at the hold is solved here so the
// shoulders sit one straight-arm reach (elbow ELB) from the palms-on-heels wrist targets. CAL.SEG would add V5 segmentedSpine (as
// h-full-bridge-controlled-hold-r3); it is off: with it the chest bone (and the head on it) kept the full lean while the visible upper
// back bent less, so the head read as tipped back mid-lean. Without it the V5 neck-to-head line stays within ~1 deg of its rest
// offset from the upper back (sandbox reading). The head is rigid with the chest (no v5r2 head motion): neck neutral.
// Arms: from hanging along the trunk (h-tall-kneeling-hip-hinge) the wrist travels to its heel target (palm on the back of the heel,
// fingers pointing down), entering late in the lean; elbows stay long. Feet: toes tucked under, heels up (deltoids-C kneeling foot:
// ankle 0.238 m over the floor, foot pitched 80 deg).
// Frame: front +X, up +Y, body left -Z (quadriceps-A / h-tall-kneeling-hip-hinge).
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, len, lerp, ez, clamp01, bisect, bodyX, restToWorld, reach, slerpV } from './_fb3h-body.mjs';

const DUR = 9;
// progress u: tall kneeling 0-0.5, back 0.5-3.0, hold 3.0-6.0, up 6.0-8.5, tall kneeling 8.5-9
export const uOf = t => { const x = ((t % DUR) + DUR) % DUR; return x < 0.5 ? 0 : x < 3 ? ez((x - 0.5) / 2.5) : x < 6 ? 1 : x < 8.5 ? 1 - ez((x - 6) / 2.5) : 0; };
export const CAL = { KX: 0.05, KY: 0.038, AY: 0.238, FOOT: 80, PHI: 14, TP: 14, ELB: 172, HEEL: [-0.354, 0.288, 0.0815], WD: [-0.065, 0.071, 0.012], SEG: false, APP: [-0.03, 0.12, -0.0], FING: [-0.2, -1, 0], NRM: [0.75, -0.3, 0.55],
  ARMX: 0.212, ARMY: 0.892, ARMZ: 0.012, ARM_IN: 0.3 };
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const ankleOf = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
const hipsOf = tp => ({ up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], tp]] });
const waistOf = w => [[[0, 0, 1], w]];
// palms-on-heels wrist target (body left = -Z): heel point + WD (toward the knees, up, a little outward)
const target = s => { const H = [CAL.HEEL[0], CAL.HEEL[1], -sg(s) * CAL.HEEL[2]]; return add(H, [CAL.WD[0], CAL.WD[1], -sg(s) * CAL.WD[2]]); };
function body(ph, tp, w) {
  const H = hipsOf(tp), d = [Math.sin(ph * Math.PI / 180), Math.cos(ph * Math.PI / 180), 0];
  const hipL = add(kneeOf('left'), mul(d, TH));
  const P = sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis)));
  return { P, H, X: bodyX(P, H, waistOf(w)) };
}
const RCH = reach(UA, FA, CAL.ELB);
export const WTOP = bisect(w => len(sub(body(CAL.PHI, CAL.TP, w).X.shoulder('left'), target('left'))) - RCH, 10, 85);
// the hips lead (pushed forward first), the pelvis and the chest follow
function state(u) {
  const a = ez(clamp01(u / 0.45)), b = ez(clamp01((u - 0.1) / 0.9));
  const ph = CAL.PHI * a, tp = CAL.TP * b, w = WTOP * b;
  return { u, ph, tp, w, ...body(ph, tp, w) };
}
const st = t => state(uOf(t));
// hands: hanging pose in rest coordinates mapped through the posed trunk -> heel target
function hand(t, s) {
  const S = st(t), X = S.X, g = sg(s);
  const Wh = X.up([g * CAL.ARMX, CAL.ARMY, CAL.ARMZ]), fh = nrm(X.dirUp([g * 0.06, -1, 0.02])), nh = nrm(X.dirUp([-g, 0, 0.05]));
  const k = ez(clamp01((S.u - CAL.ARM_IN) / (1 - CAL.ARM_IN)));
  const T = target(s), Sh = X.shoulder(s), APP = add(T, CAL.APP);
  // arm swings back on a sphere about the shoulder (direction slerp, length lerp: the elbow stays long) to a point APP over the heel
  // (k1), then the hand comes straight down onto the heel (k2)
  const k1 = ez(clamp01(k / 0.75)), k2 = ez(clamp01((k - 0.6) / 0.4));
  const dh = sub(Wh, Sh), da = sub(APP, Sh);
  const W1 = add(Sh, mul(slerpV(dh, da, k1), lerp(len(dh), len(da), k1)));
  let W = lerp(W1, T, k2);
  const dv = sub(W, Sh), L = len(dv); if (L > RCH) W = add(Sh, mul(dv, RCH / L));
  // palm: from facing the thigh to cupping the heel from behind and outside (facing forward, down and in), fingers pointing down
  const finger = slerpV(fh, CAL.FING, k), normal = slerpV(nh, [CAL.NRM[0], CAL.NRM[1], sg(s) * CAL.NRM[2]], k);
  const E = add(Sh, mul(nrm(sub(W, Sh)), UA));
  const pole = add(E, [-0.25 * k, 0.25 * (1 - k), -g * 0.12 * k]);
  return { W, finger: nrm(finger), normal: nrm(normal), pole };
}
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +st(t).tp.toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +st(t).w.toFixed(4)]] },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', relax: 0,
    wrist: t => r4(hand(t, s).W), finger: t => r4(hand(t, s).finger), normal: t => r4(hand(t, s).normal), pole: t => r4(hand(t, s).pole) }])),
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90]], pole: r4(add(kneeOf(s), [0.5, -0.25, 0])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { arch: uOf });
export const probe = { state, hand, target, WTOP, RCH };
export default {
  id: 'h-camel-pose', name: '跪姿骆驼式', nameEn: 'Kneeling Camel Pose',
  sourceBatch: 'fitness-b5',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  ...(CAL.SEG ? { v5: { segmentedSpine: true } } : {}),
  timeline: { duration: DUR, tracks: { ...P.tracks, ...(CAL.SEG ? { segmentedSpine: [[0, 0], [0.5, 0], [3.0, 0.6, 'smooth'], [6.0, 0.6], [8.5, 0, 'smooth']] } : {}) } },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'hip-flexors', 'chest'], side: 'both', pulseTrack: 'arch', pulseBase: 0.3 },
  camera: { dir: [0.25, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow'], pad: 0.16, k: 1.0, drift: 0, at: 4.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 4.5,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 2.0, 4.5, 7.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }, { j: 'leftKnee' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handL|footL', 'handR|footR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
