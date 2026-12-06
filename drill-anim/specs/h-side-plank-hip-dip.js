// h-side-plank-hip-dip 屈膝侧平板臀部下沉上抬 (Bent-Knee Side Plank Hip Dip) · fitness-r14 batch 2 (2026-12-06, sandbox draft, Hark).
// Retry of the 12-04 straight-leg attempt (7 rounds: knee bend / elbow slide). New approach: short lever, both knees bent ~90 deg and
// stacked, the bottom (left) knee and shin resting on the mat, exactly the support set of h-short-side-plank-lfx1 (its neutral pose is
// this spec's top position, unchanged). The hips sink toward the mat and lift back to the shoulder-knee line.
// Closed-form kinematics (as the fitness-b5-anti straight-leg draft, _fb4a-body): the left shoulder is held at its lfx1 world point
// (the support forearm, elbow and palm never move), the bottom knee is held at its lfx1 world point (hip-knee distance = thigh length,
// solved for the waist bend by bisection), the bottom ankle is fixed in the world, so the only moving parts are pelvis, trunk side-bend
// and the top leg, which stays stacked (top knee aimed at the point above the bottom knee, shin parallel to the bottom shin).
// Top (right) hand rests on the top hip. Loop 8 s, two reps: 0.4 top / 1.4 sink / 0.3 bottom / 1.4 lift / 0.5 top. Working side left.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, add, sub, mul, len, nrm, ez, bisect, bodyX, midJoint } from './_fb4a-body.mjs';
import base from './h-short-side-plank-lfx1.js';
const B0 = base.pose.base, DUR = 8, DIP = +(globalThis.process?.env?.DIP ?? 13);   // extra trunk tilt (deg) at the bottom
const TH0 = B0.hips.rot[0][1], W0 = B0.chest.waist[0][1], P0 = B0.pelvis, TOT0 = TH0 + W0;
const hipsFn = th => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], th]] });
const waistFn = w => [[[0, 0, 1], w]];
const X0 = bodyX(P0, hipsFn(TH0), waistFn(W0));
const S0 = X0.shoulder('left');
const ank = s => X0.low(B0.feet[s].ankle), pl = s => X0.low(B0.feet[s].poleLow);
// r14fix: both legs (bottom knee/shin on the mat, top leg stacked on it) raised LIFT m from the lfx1 points, so the bottom shin rests
// on the mat instead of sinking ~4 mm below the floor (knee and ankle stay fixed world points: 0 drift).
const LIFT = 0.006, UP = [0, LIFT, 0];
const A0 = { left: ank('left'), right: ank('right') };
const K = { left: add(midJoint(X0.hip('left'), A0.left, TH, SH, pl('left')), UP), right: add(midJoint(X0.hip('right'), A0.right, TH, SH, pl('right')), UP) };
const A = { left: add(A0.left, UP), right: add(A0.right, UP) };
const pelFor = (th, w) => sub(S0, sub(bodyX([0, 0, 0], hipsFn(th), waistFn(w)).shoulder('left'), [0, 0, 0]));
const rep = s => [[s, 0], [s + 0.4, 0], [s + 1.8, 1], [s + 2.1, 1], [s + 3.5, 0]];
const KEYS = [...rep(0), ...rep(4)];
const d = t => { t = ((t % DUR) + DUR) % DUR; for (let i = 0; i < KEYS.length; i++) { const [ta, va] = KEYS[i], [tb, vb] = KEYS[i + 1] || [DUR, KEYS[0][1]]; if (t >= ta && t < tb) return va + (vb - va) * ez((t - ta) / (tb - ta)); } return 0; };
const cache = new Map();
function poseAt(t) {
  const key = Math.round(t * 3000); if (cache.has(key)) return cache.get(key);
  const tot = TOT0 + DIP * d(t);
  const f = w => len(sub(bodyX(pelFor(tot - w, w), hipsFn(tot - w), waistFn(w)).hip('left'), K.left)) - TH;
  const w = Math.abs(f(W0)) < 1e-7 ? W0 : bisect(f, W0 - 15, W0 + 30, 50);
  const th = tot - w, P = pelFor(th, w), X = bodyX(P, hipsFn(th), waistFn(w));
  const hR = X.hip('right'), kR = add(hR, mul(nrm(sub(add(K.right, [0, 0.006, 0]), hR)), TH)), aR = add(kR, mul(nrm(sub(A.right, K.right)), SH));
  const r = { P, th, w, X, kR, aR }; cache.set(key, r); return r;
}
const r5 = a => a.map(v => +v.toFixed(5));
// knee pole: beyond the knee, away from the hip-ankle chord, so the analytic knee lands on the target knee point
const poleFor = (h, k, a) => { const m = mul(add(h, a), 0.5); return add(k, mul(nrm(sub(k, m)), 0.3)); };
function rightHand(t) {
  const { X } = poseAt(t); const Hr = X.hip('right'), Sr = X.shoulder('right');
  const up = nrm(sub(Sr, X.shoulder('left'))), cran = nrm(sub(Sr, Hr));
  return { wrist: r5(add(Hr, add(mul(up, 0.06), mul(cran, 0.14)))), finger: r5(cran), normal: r5(mul(up, -1)), pole: r5(add(Sr, add(mul(up, 0.24), [0.16, 0, -0.22]))) };
}
const footRot = B0.feet.left.rot[0];   // [AX, 150] applied after the neutral hips orientation (lfx1 hips frame) -> world list
const FROT = [[[0, 0, 1], TH0 - 90], footRot];
const P = build(DUR, {
  pelvis: t => r5(poseAt(t).P),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => +poseAt(t).th.toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +poseAt(t).w.toFixed(4)]] },
  hands: {
    left: B0.hands.left,
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => rightHand(t).wrist, finger: t => rightHand(t).finger, normal: t => rightHand(t).normal, pole: t => rightHand(t).pole },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r5(A.left), rot: FROT, pole: t => r5(poleFor(poseAt(t).X.hip('left'), K.left, A.left)) },
    right: { mode: 'free', frame: 'world', ankle: t => r5(poseAt(t).aR), rot: FROT, pole: t => { const p = poseAt(t); return r5(poleFor(p.X.hip('right'), p.kR, p.aR)); } },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { dip: d });
export default {
  ...base,
  id: 'h-side-plank-hip-dip', name: '屈膝侧平板臀部下沉上抬', nameEn: 'Bent-Knee Side Plank Hip Dip',
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.relax) } },
  highlight: { groups: ['obliques', 'glute-med'], side: 'both', pulseTrack: 'dip', pulseBase: 0.3 },
  camera: { ...base.camera, at: 2.0, fitTimeline: true },
  stillAt: 0.2,
  keyFrames: [0.2, 1.1, 1.95, 2.8],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'leftKnee' }, { j: 'leftAnkle' }], allowContact: [] },
};
