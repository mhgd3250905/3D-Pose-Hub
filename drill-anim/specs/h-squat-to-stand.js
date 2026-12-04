// h-squat-to-stand 抓脚深蹲到体前屈往返 (squat-to-stand, bodyweight mobility) · fitness-b2 extra (Hark, 2026-12-04, branch
// qua/fitness-b2-hark).
// Standing feet a little wider than the hips, toes turned out; fold forward and hook the fingers over the front of the shoes.
// Without letting go, sink into a deep squat (heels down, chest up, elbows inside the knees pressing them out), hold, then lift the
// hips and straighten the knees as far as they go back into the forward fold. Tempo 2-1-2 + 1 s in the fold: fold 0-0.5 s,
// down 0.5-2.5 s, hold to 3.5 s, up to 5.5 s, fold to 6 s; 2 reps in 12 s.
// Closed form, no in-page solver: feet and hands are fixed world points (each hand hooked over the toe box of its shoe, fingers
// curled with the flare2-r2 'hook' finger shape via v5r2.hands); the hip centre travels on a fixed path between the fold and the
// squat and, at every frame, the trunk pitch is solved here (bisection) so that shoulder -> wrist equals the arm length wanted for
// that frame (elbows near straight in the fold, slightly bent in the squat). The waist adds a little forward flexion in the fold
// only and extends the upper back WEXT deg in the squat (chest up). Knees are leg IK with the pole straight out over the toes (knees track the feet). drill-anim/specs/_fb3h-body.mjs mirrors
// the engine body() maths.
// Frame: front +X, up +Y, body left -Z; floor y = 0 (no mat).
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, len, lerp, ez, bisect, bodyX, restToWorld, reach } from './_fb3h-body.mjs';

const DUR = 12, REP = 6;
// u: 0 = fold, 1 = deep squat
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.5 ? 0 : x < 2.5 ? ez((x - 0.5) / 2) : x < 3.5 ? 1 : x < 5.5 ? 1 - ez((x - 3.5) / 2) : 0; };
export const CAL = {
  AZ: 0.170, AY: 0.0844, TOE: 34,                 // ankle half-width, ankle height (rest standing), toe-out deg
  GF: 0.170, GY: 0.026, GIN: 0.060,               // wrist: along the foot from the ankle, height above the ankle, inward
  KFOLD: 162, HXF: -0.135,                        // fold: knee angle, hip-centre x
  HXS: 0.020, HYS: 0.280,                        // squat: hip-centre x, y
  DF: 0.475, DS: 0.482, WFLEX: 22, WEXT: 4, KOUT: 6,                // shoulder->wrist distance fold / squat, waist flexion in the fold
};
const footDir = s => [Math.cos(CAL.TOE * Math.PI / 180), 0, -sg(s) * Math.sin(CAL.TOE * Math.PI / 180)];
// knee pole: KOUT deg further out than the foot (knees pushed out over the little toes)
const kneeDir = s => { const a = (CAL.TOE + CAL.KOUT) * Math.PI / 180; return [Math.cos(a), 0, -sg(s) * Math.sin(a)]; };
const ankleOf = s => [0, CAL.AY, -sg(s) * CAL.AZ];
const wristOf = s => add(add(ankleOf(s), mul(footDir(s), CAL.GF)), [0, CAL.GY, sg(s) * CAL.GIN]);
const HC = sub([0, REST.hip('left')[1], REST.hip('left')[2]], REST.pelvis);   // pelvis joint -> hip centre (rest)
// fold hip-centre y: |hip - ankle| = reach(knee) at the fold
const HYF = (() => { const A = ankleOf('left'), lat = A[2] - (-REST.hip('left')[0]); const r = reach(TH, SH, CAL.KFOLD);
  return A[1] + Math.sqrt(r * r - (CAL.HXF - A[0]) ** 2 - lat * lat); })();
const hipsOf = th => ({ up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -th]] });
const waistOf = w => [[[0, 0, 1], -w]];
function pose(u, th) {
  const Hc = [lerp(CAL.HXF, CAL.HXS, u), lerp(HYF, CAL.HYS, ez(u)), 0];
  const H = hipsOf(th), P = sub(Hc, restToWorld(H, HC));
  const w = CAL.WFLEX * (1 - u) - CAL.WEXT * u;
  return { th, w, P, X: bodyX(P, H, waistOf(w)) };
}
const memo = new Map();
export function state(u) {
  const k = u.toFixed(5); if (memo.has(k)) return memo.get(k);
  const D = lerp(CAL.DF, CAL.DS, u), W = wristOf('left');
  const th = bisect(a => len(sub(pose(u, a).X.shoulder('left'), W)) - D, 0, 150);
  const S = { ...pose(u, th), u }; memo.set(k, S); return S;
}
const st = t => state(uOf(t));
function hand(t, s) {
  const S = st(t), W = wristOf(s), Sh = S.X.shoulder(s), f = footDir(s);
  const mid = mul(add(Sh, W), 0.5);
  return { W, finger: nrm(add(f, [0, -0.18, 0])), normal: [0, -1, 0], pole: add(mid, [-0.6, 0.05, sg(s) * lerp(-0.12, 0.10, S.u)]) };
}
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +(-st(t).th).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +(-st(t).w).toFixed(4)]] },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', relax: 0,
    wrist: r4(wristOf(s)), finger: t => r4(hand(t, s).finger), normal: [0, -1, 0], pole: t => r4(hand(t, s).pole) }])),
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[0, 1, 0], 90 + sg(s) * CAL.TOE]], pole: r4(add(add(ankleOf(s), mul(kneeDir(s), 0.8)), [0, 0.45, 0])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { squat: uOf });
const HOOK = mix({ hook: 1 });
export default {
  id: 'h-squat-to-stand', name: '抓脚深蹲到体前屈往返', nameEn: 'Squat to Stand',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // head: relaxed down in the fold, eyes forward-down with the chest up in the squat
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(8 - 20 * uOf(t)).toFixed(2), 0, 0]), hands: { left: perFrame(DUR, () => HOOK), right: perFrame(DUR, () => HOOK) } },
  highlight: { groups: ['hamstrings', 'adductors', 'glute-max'], side: 'both', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [0, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 1.5, 3.0, 4.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handL|footL', 'handR|footR', 'torso|thighL', 'torso|thighR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
