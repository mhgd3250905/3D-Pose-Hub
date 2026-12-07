// h-db-rdl-to-row 哑铃硬拉接俯身划船 (dumbbell Romanian deadlift to bent-over row, two dumbbells) · fitness-r14 Hark (2026-12-06,
// sandbox draft, branch hark/fitness-r14).
// Standing tall, feet hip-width, a dumbbell in each hand hanging in front of the thighs, palms toward the body. 1) Knees unlock a
// little, the hips push straight back and the trunk hinges forward with a long flat back, the dumbbells sliding down in front of the
// legs to just below the knees (Romanian deadlift); 2) holding that hinge, bend both elbows and row the dumbbells up beside the lower
// ribs, elbows close to the body, palms turning in on the way up; 3) brief hold; 4) lower slowly until the arms hang straight again;
// 5) drive the hips forward and stand tall. 2 reps in 10 s, 5.0 s per rep: 0.25 still, 1.3 down, 0.15 bottom, 0.8 row, 0.4 hold,
// 0.8 lower, 0.1 bottom, 1.0 up, 0.2 still.
// Closed form on the training-human-v3-armfix rest, no solver:
//   - trunk as h-db-bent-over-row (fitness-b8): pelvis turned L deg forward about world X, waist 0 (rigid flat back, neck neutral);
//     L, the pelvis set-back PZ and the knee target KNEE ease from STAND to BOTTOM with the hinge progress h; the pelvis height is
//     the one that gives that knee (bisect, hub IK legs); ankles fixed, knee poles straight ahead;
//   - hanging arm (chest = rest coordinates): D = world straight down seen from the tilted chest; upper arm D tipped A0 out and FW
//     forward in the world (FW eases FWS -> FWB with h so the dumbbells clear the thighs and then the knees), forearm FD less forward
//     (elbow ~175); palms toward the body (world -Z made perpendicular to the forearm) = pronated, dumbbells across the legs;
//   - row (only at the bottom, h = 1): h-db-bent-over-row armRow (slerp from the hanging arm to the two-bone solution that puts the
//     wrist at WT beside the lower ribs, elbows close); the palm turns from pronated to semi-neutral (SUP) over the first 60 % of the
//     pull so the dumbbell lies along the body beside the ribs (hand frame as h-db-upright-row, fitness-b7).
// Dumbbells: two-dumbbell set-up of h-db-bent-over-row / h-db-squat-curl (recipe hands native, v5.grip right + v5.grip2 left, a spec
// dumbbell on each grip channel, plate 40 mm, 0.30 m). Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez, slerpV, bisect, bodyX, midJoint } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { ANK_Y: 0.084, FX: 0.13, FZ: 0.035,
  STAND: { L: 0, PZ: 0.0, KNEE: 175 }, BOTTOM: { L: 68, PZ: -0.19, KNEE: 150 },
  A0: 3, FWS: 0.34, FWB: 0.02, FD: 0.04, WT: [0.25, 1.10, 0.02], SUP: -50, TURN: 0.35, BUL: 0.12,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const hOf = t => { t = loc(t); return t < 3.0 ? seg(t, 0.25, 1.55) : 1 - seg(t, 3.8, 4.8); };
export const rOf = t => { t = loc(t); return t < 2.5 ? seg(t, 1.7, 2.5) : 1 - seg(t, 2.9, 3.7); };
const D2R = Math.PI / 180;
const mix = (a, b, h) => a + (b - a) * h;
const rotX = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const knee = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
const ank = s => [sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ];
// body at hinge progress h: lean L, pelvis P (height from the knee target), world -> chest direction map
const bodyMemo = new Map();
export function bodyAt(h) {
  const k = h.toFixed(6); if (bodyMemo.has(k)) return bodyMemo.get(k);
  const L = mix(CAL.STAND.L, CAL.BOTTOM.L, h), PZ = mix(CAL.STAND.PZ, CAL.BOTTOM.PZ, h), KN = mix(CAL.STAND.KNEE, CAL.BOTTOM.KNEE, h);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], L]] };
  const PY = bisect(y => knee(bodyX([0, y, PZ], hips).hip('left'), ank('left')) - KN, 0.55, 0.99);
  const b = { L, P: [0, PY, PZ], hips, toC: w => rotX(w, -L) };
  bodyMemo.set(k, b); return b;
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// arm at hinge h, pull r (r > 0 only at h = 1), rest/chest coordinates
export function arm(h, r, s) {
  const g = sg(s), B = bodyAt(h), D = B.toC([0, -1, 0]), FW = mix(CAL.FWS, CAL.FWB, h);
  const a0 = nrm(add(add(D, [g * Math.sin(CAL.A0 * D2R), 0, 0]), B.toC([0, 0, FW]))), F0 = nrm(add(D, B.toC([0, 0, FW - CAL.FD])));
  const S = REST.shoulder(s), WT = [g * CAL.WT[0], CAL.WT[1], CAL.WT[2]], ET = midJoint(S, WT, UA, FA, add(S, [g * 0.15, -0.1, -1]));
  const aT = nrm(sub(ET, S)), FT = nrm(sub(WT, ET));
  const a = r > 0 ? nrm(add(slerpV(a0, aT, r), [g * CAL.BUL * Math.sin(Math.PI * r), 0, 0])) : a0;   // elbows bow out a little mid-pull: dumbbells pass outside the thighs
  const F = r > 0 ? slerpV(F0, FT, r * r * (3 - 2 * r)) : F0;   // forearm turns late: the hands rise before they come back past the knees
  const nP = B.toC([0, 0, -1]), nS = nrm([-g * Math.cos(CAL.SUP * D2R), 0, Math.sin(CAL.SUP * D2R)]);
  const u = ez(Math.min(1, r / CAL.TURN)), nb = u > 0 ? slerpV(nP, nS, u) : nP, n = nrm(sub(nb, mul(F, dot(nb, F))));
  const E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm(add(B.toC([0, 0, -1]), [g * 0.3, 0, 0])), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const memo = new Map(); const at = (t, s) => { const k = s + (+t).toFixed(5); if (!memo.has(k)) memo.set(k, arm(hOf(t), rOf(t), s)); return memo.get(k); };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(at(t, s).W), finger: t => r4(at(t, s).finger), normal: t => r4(at(t, s).normal), poleUp: t => r4(at(t, s).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(ank(s)), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: t => r4(bodyAt(hOf(t)).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +bodyAt(hOf(t)).L.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: t => Math.max(hOf(t), rOf(t)) });
export const probe = { hOf, rOf, arm, bodyAt };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-rdl-to-row', name: '哑铃硬拉接俯身划船', nameEn: 'Dumbbell RDL to Row',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glute-max', 'lats', 'scapular'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.85, 0.15, 0.5], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.7, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.6,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.1, 1.6, 2.7, 4.3],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
