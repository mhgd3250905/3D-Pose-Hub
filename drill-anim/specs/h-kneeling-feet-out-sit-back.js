// h-kneeling-feet-out-sit-back 跪姿分脚后坐 (Kneeling Feet-Out Sit-Back onto books) · fitness-yao (Hark, 2026-12-07, branch hark/fitness-yao).
// Source: B站「刀刻特Yao」#153 BV1hb7a6sEaN (yoga blocks under the seat; here two thick books, a home object). The source frame is
// unclear, so this is a designed safe version: tall kneeling on the mat, knees hip-width, both shins turned out so the feet (insteps
// down, toes pointing back) sit outside the hips; arms crossed on the chest. Keeping the trunk tall, sit the hips back and down
// between the heels onto a stack of two books, pause, then squeeze the glutes and rise back to tall kneeling. The books keep the
// knee bend moderate (about 145 deg at the bottom, never a full kneel-sit), the thighs turn inward at the hip under load.
// Closed form, no solver (pattern of h-tall-kneeling-hip-hinge): knees are fixed world points; each thigh is a rigid line from its
// knee tilted back by PHI(u); the pelvis (and the tall trunk, leaning only TH deg) is placed so both hip joints sit exactly one thigh
// length from the knees (_fb3h-body mirrors engine body()). Ankles are fixed world points one shin length from the knee, the shin
// turned out ALPHA deg from straight back; foot = instep-down rotation of h-tall-kneeling-hip-hinge plus ALPHA about Y.
// Loop 10 s, two reps of 5 s: still 0.4, down 1.8, pause on the books 1.3, up 1.3, still 0.2.
// Frame: front +X, up +Y, body left -Z.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, ez, bodyX, restToWorld } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.4 ? 0 : x < 2.2 ? ez((x - 0.4) / 1.8) : x < 3.5 ? 1 : x < 4.8 ? 1 - ez((x - 3.5) / 1.3) : 0; };
// KX/KY knee joint, AY ankle height (instep down, as h-tall-kneeling-hip-hinge), PHI thigh tilt at the bottom, TH trunk lean at the
// bottom, ALPHA shin turn-out, BX/BL/BW/BH = two stacked books (centre x, depth x, width z, height of each; top = 2*BH)
export const CAL = { KX: 0.05, KY: 0.054, AY: 0.036, PHI: 72, TH: 6, ALPHA: 30, FOOT: 161.8, BX: -0.385, BL: 0.17, BW: 0.24, BH: 0.039 };
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.081543];
const D = Math.PI / 180;
function state(u) {
  const th = CAL.TH * u, ph = CAL.PHI * u, H = { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -th]] };
  const d = [-Math.sin(ph * D), Math.cos(ph * D), 0];
  const hipL = add(kneeOf('left'), mul(d, TH));
  const P = sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis)));
  return { th, ph, H, P, X: bodyX(P, H, []) };
}
const st = t => state(uOf(t));
const SHH = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2);
export const ankleOf = s => { const K = kneeOf(s); return [K[0] - SHH * Math.cos(CAL.ALPHA * D), CAL.AY, K[2] - sg(s) * SHH * Math.sin(CAL.ALPHA * D)]; };
// arms crossed on the chest (h-good-morning / h-sit-up chest hands: each palm on the front of the opposite shoulder)
const chestHand = (at, fin, pole) => ({ mode: 'free', frame: 'chest', palmAt: at, finger: fin, normal: [0, -0.25, -1], poleUp: pole });
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +(-st(t).th).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: chestHand([0.106, 1.335, 0.152], [0.55, 0.45, -0.5], [-0.12, 1.10, 0.22]), left: chestHand([-0.074, 1.312, 0.166], [-0.55, 0.45, -0.5], [0.10, 1.10, 0.24]) },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90 - sg(s) * CAL.ALPHA]],
    pole: r4(add(kneeOf(s), [0.5, -0.25, -sg(s) * 0.12])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sit: uOf });
export const probe = { st, uOf, ankleOf, kneeOf };
const book = (i, c, e) => ({ type: 'mat', block: true, required: true, role: 'book', at: [CAL.BX + (i ? 0.008 : 0), CAL.BH * (i + 1), i ? -0.006 : 0],
  size: [CAL.BL - (i ? 0.012 : 0), CAL.BW - (i ? 0.01 : 0), CAL.BH - 0.002], colour: c, edgeColour: e });
export default {
  id: 'h-kneeling-feet-out-sit-back', name: '跪姿分脚后坐', nameEn: 'Kneeling Feet-Out Sit-Back',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'quadriceps'], side: 'both', pulseTrack: 'sit', pulseBase: 0.3 },
  camera: { dir: [0.75, 0.3, 0.85], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.16, k: 1.0, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.8,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }, book(0, '#7d5a43', '#6c4b36'), book(1, '#3f5f7a', '#344f66')],
  keyFrames: [0.2, 1.3, 2.8, 4.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }, { j: 'leftKnee' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso', 'forearmL|forearmR', 'handL|forearmR', 'handR|forearmL', 'torso|book'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
