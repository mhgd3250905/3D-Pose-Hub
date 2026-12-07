// h-kneeling-feet-out-sit-back 跪姿分脚后坐 (Kneeling Feet-Out Sit-Back, feet on blocks) · fitness-yao (Hark, 2026-12-07, branch
// hark/fitness-yao; r2 after the hark-sk review: follows the source, a yoga block under each foot / lower shin, knees wide).
// Source: B站「刀刻特Yao」#153 BV1hb7a6sEaN. Tall kneeling on the mat with the knees clearly wider than the hips; each shin points
// back and a little out, and each foot (instep down, toes pointing back) with the lower shin rests on a yoga block (or a stack of
// books) lying flat; arms crossed on the chest. Keeping the trunk tall, sit the hips back and down toward the heels, pause, then
// squeeze the glutes and rise back to tall kneeling. The seat stays clear of the feet (they are outside the hips).
// Closed form, no solver (pattern of h-tall-kneeling-hip-hinge): knees are fixed world points KW out from the midline; each thigh
// is a rigid line from its knee to its hip joint (the hip-to-knee sideways offset is constant), tilted back by PHI(u); the pelvis
// (and the tall trunk, leaning only TH deg) is placed so both hip joints sit exactly one thigh length from the knees (_fb3h-body
// mirrors engine body()). Ankles are fixed world points one shin length from the knee, raised onto the block top BT, the shin
// turned out ALPHA deg from straight back; foot = instep-down rotation of h-tall-kneeling-hip-hinge plus ALPHA about Y.
// Loop 10 s, two reps of 5 s: still 0.4, down 1.8, pause 1.3, up 1.3, still 0.2.
// Frame: front +X, up +Y, body left -Z.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, ez, bodyX, restToWorld } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.4 ? 0 : x < 2.2 ? ez((x - 0.4) / 1.8) : x < 3.5 ? 1 : x < 4.8 ? 1 - ez((x - 3.5) / 1.3) : 0; };
// KX/KY knee joint, KW knee distance from the midline (hip joint 0.0815), AY ankle height above the surface the instep lies on
// (as h-tall-kneeling-hip-hinge), PHI thigh tilt at the bottom, TH trunk lean at the bottom, ALPHA shin turn-out,
// BT block top (yoga block lying flat), BL/BW block length (x) / width (z), BF block front edge ahead of the ankle joint (x),
// BO block centre outward of the ankle (z)
export const CAL = { KX: 0.05, KY: 0.0345, KW: 0.15, AY: 0.039, PHI: 64, TH: 8, ALPHA: 20, FOOT: 161.8, BT: 0.075, BL: 0.23, BW: 0.15, BF: 0.015, BO: 0.025, KL: 0.0026, KV: 0.0029 };
// r3: KL/KV knee lift — the kneecap skin turns with the thigh and sits ~6 mm lower at tall kneeling than at the bottom, so the knee
// joint rides KL + KV·(1−u) above KY (2.9 mm travel): kneecap/shin−mat −0.8…+2.9 mm over the whole loop
const HIPW = 0.081543;
const kneeOf = (s, u = 0.5) => [CAL.KX, CAL.KY + CAL.KL + CAL.KV * (1 - u), -sg(s) * CAL.KW];
const D = Math.PI / 180;
function state(u) {
  const th = CAL.TH * u, ph = CAL.PHI * u, H = { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -th]] };
  const dz = (CAL.KW - HIPW) / TH, q = Math.sqrt(1 - dz * dz);
  const d = [-Math.sin(ph * D) * q, Math.cos(ph * D) * q, sg('left') * dz];
  const hipL = add(kneeOf('left', u), mul(d, TH));
  const P = sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis)));
  return { th, ph, H, P, X: bodyX(P, H, []) };
}
const st = t => state(uOf(t));
// hip joint of side s at phase u (the thigh line from the knee used in state(); right side mirrored in z)
const hipOf = (s, u) => { const dz = (CAL.KW - HIPW) / TH, q = Math.sqrt(1 - dz * dz), ph = CAL.PHI * u * D; return add(kneeOf(s, u), mul([-Math.sin(ph) * q, Math.cos(ph) * q, sg(s) * dz], TH)); };
const AYW = CAL.BT + CAL.AY, SHH = Math.sqrt(SH * SH - (AYW - kneeOf('left')[1]) ** 2);
export const ankleOf = s => { const K = kneeOf(s); return [K[0] - SHH * Math.cos(CAL.ALPHA * D), AYW, K[2] - sg(s) * SHH * Math.sin(CAL.ALPHA * D)]; };
// arms crossed on the chest (h-good-morning / h-sit-up chest hands: each palm on the front of the opposite shoulder)
const chestHand = (at, fin, pole) => ({ mode: 'free', frame: 'chest', palmAt: at, finger: fin, normal: [0, -0.25, -1], poleUp: pole });
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +(-st(t).th).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: chestHand([0.106, 1.335, 0.152], [0.55, 0.45, -0.5], [-0.12, 1.10, 0.22]), left: chestHand([-0.074, 1.312, 0.166], [-0.55, 0.45, -0.5], [0.10, 1.10, 0.24]) },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90 - sg(s) * CAL.ALPHA]],
    // r3: per-frame pole = K + 2·(K − (hip+ankle)/2) (as h-kneeling-forearm-wiper) so the knee stays on kneeOf and on the mat
    pole: t => { const u = uOf(t), K = kneeOf(s, u), Hp = hipOf(s, u), A = ankleOf(s); return r4(K.map((x, i) => x + 2 * (x - (Hp[i] + A[i]) / 2))); } }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sit: uOf });
// one yoga block (lying flat) under each foot and lower shin; mat prop: at = top centre, size [x, z, height]
export const blockAt = s => { const A = ankleOf(s); return [A[0] + CAL.BF - CAL.BL / 2, CAL.BT, A[2] - sg(s) * CAL.BO]; };
export const probe = { st, uOf, ankleOf, kneeOf, hipOf, blockAt };
const block = s => ({ type: 'mat', block: true, required: true, role: 'block', at: r4(blockAt(s)), size: [CAL.BL, CAL.BW, CAL.BT], colour: '#6f8f7a', edgeColour: '#5c7a66' });
export default {
  id: 'h-kneeling-feet-out-sit-back', name: '跪姿分脚后坐', nameEn: 'Kneeling Feet-Out Sit-Back',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'quadriceps'], side: 'both', pulseTrack: 'sit', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.35, 0.85], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.16, k: 1.0, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.8,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }, block('left'), block('right')],
  keyFrames: [0.2, 1.3, 2.8, 4.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }, { j: 'leftKnee' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso', 'forearmL|forearmR', 'handL|forearmR', 'handR|forearmL' ] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
