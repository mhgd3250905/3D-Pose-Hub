// h-db-bent-over-row 双哑铃俯身划船 (bent-over two-dumbbell row) · fitness-b8 (Hark, 2026-12-04, branch qua/fitness-b8-hark).
// Feet hip-width, knees soft, hinge at the hips until the trunk is about 45 deg forward with a long flat back, head and neck in line
// with the trunk (eyes to the floor a little ahead). A dumbbell in each hand, neutral grip (palms facing each other), arms hanging
// straight under the shoulders. 1) Pull both dumbbells up toward the lower ribs, elbows travelling back close to the body;
// 2) pause 0.4 s with the elbows behind the back line; 3) lower until the arms are straight again. Trunk angle, hips and knees stay
// still the whole time. 2 reps in 10 s: 0.5 s still, 1.3 s up, 0.4 s hold, 1.9 s down, 0.9 s still per 5 s rep.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver:
//   - trunk: pelvis turned HINGE deg forward about world X (hips rot), waist 0, so pelvis, chest and head are one rigid flat-back
//     line (neck neutral); the pelvis sits PZ behind the feet and at the height that gives the soft knee KNEE (bisect, hub IK legs);
//   - arms in rest (= chest) coordinates: D = world straight down seen from the tilted chest. Upper arm a: slerp from D (tipped
//     A0 deg out and BACK0 back, elbow ~173 deg) to the top upper arm; forearm F: slerp from D to the top forearm. Top = the two-bone
//     solution (elbow pole behind and a little out, elbows close) that puts the wrist at WT, beside the lower ribs (elbow ~62 deg);
//     palm n: from the midline (neutral grip) turned -SUP deg toward the back of the chest (semi-neutral, thumbs a little in: less
//     forearm twist on the V5 elbow);
//   - hand frame from F and n as h-db-upright-row (fitness-b7): right local -X / left local +X along the fingers, local -Y = palm.
// Dumbbells: the two-dumbbell set-up of h-db-cuban-press / h-db-upright-row (recipe hands native, v5.grip right + v5.grip2 left, a
// spec dumbbell on each grip channel, plate 40 mm, 0.30 m). h-band-bent-over-row (this batch) reuses the body (export hinge / armRow).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez, slerpV, bisect, bodyX, midJoint, rotV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { HINGE: 45, PZ: -0.115, KNEE: 158, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, A0: 8, BACK0: 0.08, WT: [0.25, 1.10, 0.02], SUP: -50,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
export const rOf = t => { t = ((t % REP) + REP) % REP; return t < 2.2 ? seg(t, 0.5, 1.8) : 1 - seg(t, 2.2, 4.1); };
const D2R = Math.PI / 180;
const rotX = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const knee = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
// rigid hinged trunk: pelvis height from the knee target
export function hinge(c = CAL) {
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], c.HINGE]] };
  const ank = s => [sg(s) * c.FX, c.ANK_Y, c.FZ];
  const f = y => knee(bodyX([0, y, c.PZ], hips).hip('left'), ank('left')) - c.KNEE;
  const PY = bisect(f, 0.55, 0.95);
  return { P: [0, PY, c.PZ], hips, ank, D: rotX([0, -1, 0], -c.HINGE) };
}
export const H0 = hinge();
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// arm at pull progress r (0..1), rest coordinates
export function armRow(r, s, c = CAL, D = H0.D) {
  const g = sg(s);
  const a0 = nrm(add(D, [g * Math.sin(c.A0 * D2R), 0, -c.BACK0]));
  const S = REST.shoulder(s), WT = [g * c.WT[0], c.WT[1], c.WT[2]], ET = midJoint(S, WT, UA, FA, add(S, [g * 0.15, -0.1, -1]));
  const aT = nrm(sub(ET, S)), FT = nrm(sub(WT, ET));
  const a = slerpV(a0, aT, r), F = slerpV(D, FT, r);
  const n0 = nrm([-g * Math.cos(c.SUP * D2R), 0, Math.sin(c.SUP * D2R)]), n1 = nrm(sub(n0, mul(F, dot(n0, F)))), n = c.ROLL ? nrm(rotV(n1, F, c.ROLL[s] * g)) : n1;   // optional extra palm roll about the forearm
  const E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm([g * 0.3, 0, -1]), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// optional forearm roll (hub elbowTwist, deg) that cancels the elbow twist the V5 check measured on this arm path without it
// (fitted on the h-band-bent-over-row diagnostic: twist ~ flex * (1 - 0.0025 flex), flex = 180 - elbow angle; sign per side)
export const elbowFlex = (r, s, c = CAL) => { const A = armRow(r, s, c); return 180 - Math.acos(Math.max(-1, Math.min(1, -dot(A.a, A.F)))) / D2R; };
export const hand = (s, rf, c = CAL) => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(armRow(rf(t), s, c).W), finger: t => r4(armRow(rf(t), s, c).finger),
  normal: t => r4(armRow(rf(t), s, c).normal), poleUp: t => r4(armRow(rf(t), s, c).pole),
  ...(c.ETW ? { elbowTwist: t => { const f = elbowFlex(rf(t), s, c); return +(-sg(s) * c.ETW * f * (1 - 0.0025 * f)).toFixed(3); } } : {}) });
export const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(H0.ank(s)), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
export const bodyBase = (rf, c = CAL) => ({
  pelvis: r4(H0.P), hips: H0.hips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left', rf, c), right: hand('right', rf, c) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
});
const P = build(DUR, bodyBase(rOf), { pull: rOf });
export const probe = { rOf, armRow, H0 };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export const V5GRIP = { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export const CAMERA = { dir: [-0.85, 0.15, 0.5], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true };
export default {
  id: 'h-db-bent-over-row', name: '双哑铃俯身划船', nameEn: 'Bent-Over Dumbbell Row',
  sourceBatch: 'fitness-b8',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: V5GRIP,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'scapular'], side: 'both', pulseTrack: 'pull', pulseBase: 0.35 },
  camera: CAMERA,
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.3, 1.2, 2.0, 3.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
