// h-tall-kneeling-hip-hinge 跪立前倾挺胯 (tall-kneeling hip hinge, bodyweight) · fitness-b2 extra (Hark, 2026-12-04, branch
// qua/fitness-b2-hark).
// Tall kneeling on the mat, knees hip-width, shins and insteps flat on the mat (toes pointing back). Keeping the trunk one straight
// line (no spine bend, head in line), push the hips back so the thighs tilt back and the upper body leans forward to ~45 deg, hold,
// then squeeze the glutes and drive the hips forward back to tall kneeling. The hips stay well above the heels (no sitting back).
// Tempo 2-1-1 + 0.5 s: hinge 0.5-2.5 s, hold to 3.5 s, back up to 4.5 s; 2 reps in 9 s.
// Closed form, no in-page solver: knees are fixed world points, each thigh is a rigid line from its knee tilted back by PHI(u), the
// pelvis (and with it the whole straight trunk) pitches forward by THETA(u); the pelvis position is solved here so the hip joints sit
// exactly one thigh length above the knees (drill-anim/specs/_fb3h-body.mjs mirrors the engine body() maths), and the leg IK
// (free world ankle one shin length behind the knee, knee pole in front) lands the knee on that point. Arms hang along the trunk
// (fixed in the chest frame, palms facing the thighs), so they ride with the lean. Feet: instep down, toes back
// (h-kneeling-instep-stretch-rr5 foot rotation, in this frame).
// Frame: front +X, up +Y, body left -Z (quadriceps-A).
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, lerp, ez, bodyX, restToWorld } from './_fb3h-body.mjs';

const DUR = 9, REP = 4.5;
// rep progress u: rest 0-0.5, hinge 0.5-2.5 (2 s), hold 2.5-3.5, up 3.5-4.5 (1 s)
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.5 ? 0 : x < 2.5 ? ez((x - 0.5) / 2) : x < 3.5 ? 1 : 1 - ez(x - 3.5); };
// CAL: knee joint height / x, ankle (instep down) height, trunk lean THETA and thigh tilt PHI at the bottom (deg), foot pitch
export const CAL = { KX: 0.05, KY: 0.054, AY: 0.036, THETA: 45, PHI: 24, FOOT: 161.8, ARMX: 0.212, ARMY: 0.892, ARMZ: 0.012 };
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const hipsOf = th => ({ up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -th]] });
function state(u) {
  const th = CAL.THETA * u, ph = CAL.PHI * u, H = hipsOf(th);
  const d = [-Math.sin(ph * Math.PI / 180), Math.cos(ph * Math.PI / 180), 0];
  const hipL = add(kneeOf('left'), mul(d, TH));
  const P = sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis)));
  return { th, ph, H, P, X: bodyX(P, H, []) };
}
const st = t => state(uOf(t));
const ankleOf = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
// hands: hanging along the trunk in rest coordinates (elbow ~170 deg), mapped through the posed trunk
function hand(t, s) {
  const X = st(t).X, g = sg(s);
  const Wr = [g * CAL.ARMX, CAL.ARMY, CAL.ARMZ];
  return { W: X.up(Wr), finger: nrm(X.dirUp([g * 0.06, -1, 0.02])), normal: nrm(X.dirUp([-g, 0, 0.05])), pole: X.up([g * 0.26, 1.13, -0.30]) };
}
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +(-st(t).th).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', relax: 0,
    wrist: t => r4(hand(t, s).W), finger: t => r4(hand(t, s).finger), normal: t => r4(hand(t, s).normal), pole: t => r4(hand(t, s).pole) }])),
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90]], pole: r4(add(kneeOf(s), [0.5, -0.25, 0])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hinge: uOf });
export default {
  id: 'h-tall-kneeling-hip-hinge', name: '跪立前倾挺胯', nameEn: 'Tall-Kneeling Hip Hinge',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings'], side: 'both', pulseTrack: 'hinge', pulseBase: 0.3 },
  camera: { dir: [0, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 1.0, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 1.5, 3.0, 4.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }, { j: 'leftKnee' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handL|thighL', 'handR|thighR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
