// h-db-bent-over-y-raise 俯身哑铃 Y 举 (bent-over dumbbell Y raise) · fitness-b9 (Hark, 2026-12-04, branch qua/fitness-b9-hark).
// Feet hip-width, knees soft, hinge at the hips until the trunk is about 45 deg forward with a long flat back, head and neck in line
// with the trunk. A light dumbbell in each hand, palms facing each other, arms hanging under the shoulders. 1) With long arms (elbows
// soft), raise both dumbbells forward and out into a Y, up to about the line of the trunk, thumbs toward the ceiling; 2) pause 0.4 s;
// 3) lower slowly to hanging. Trunk, hips and knees stay still. 2 reps in 10 s: still 0.5 s, up 1.5 s, hold 0.4 s, down 1.9 s,
// still 0.7 s per 5 s rep; t = 0 = 10 s (loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Trunk = the hinge of
// h-db-bent-over-row (fitness-b8, branch qua/fitness-b8-hark; copied here, that file is not on main): pelvis turned HINGE deg about
// world X, pelvis-chest-head one rigid flat-back line (neck neutral), pelvis height from the soft-knee target (bisect).
// Arms in rest (= chest) coordinates: upper arm a slerps from D (world straight down seen from the tilted chest, tipped A0 deg out)
// to the Y direction YT (YA deg out from the spine line, YF of the full in-line lift); forearm = a bent ELB deg toward the palm; palm
// n = the midline direction made perpendicular to the forearm (palms in = thumbs up at the top); hand frame as h-db-farmer-walk.
// Dumbbells: the two-dumbbell set-up of h-db-farmer-walk (v5.grip right + v5.grip2 left, plate 40 mm, 0.30 m).
// Round 2: round 1 (YF 0.85, elbow bend 8 deg) read V5 elbow pinch 0.846 at the top (0.854 on the way up): lift YF 0.85 -> 0.78
// of the in-line Y and elbows straighter (8 -> 5 deg).
// Round 3: round 2 still read 0.846 at the top (the pinch falls with the lift, not the elbow: 0.854 hanging, 0.853 halfway): lift
// YF 0.78 -> 0.68 (arms just below the trunk line) and a hub forearm roll elbowTwist = side x ETW x lift, which brings the V5 elbow
// twist at the top back toward its hanging value (L +5 / R -5 deg, where the pinch reads 0.854).
// fitness-b10 (Hark, 2026-12-04, branch qua/fitness-b10-hark): taken over from qua/fitness-b9-hark (b9 round 3: V5 pinch L 0.854 /
// R 0.844, both at the top of the Y). Right arm only, sandbox readings at the top (f66): right forearm roll ETWR 8 -> 0.844, 16 -> no
// reading (timed out), 0 -> 0.848, -10 -> 0.843; right elbow bend ELBR 2 + ETWR 2 -> 0.845. Not over 0.85 after these two rounds:
// SKIPPED, not on the render card. File left at ETWR 0 (best reading, 0.848). Left arm unchanged (0.854).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, TH, SH, UA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez, slerpV, bisect, bodyX } from './_fb3h-body.mjs';
import { FA } from './_home-armfix-r1.mjs';

const DUR = 10, REP = 5;
export const CAL = { HINGE: 45, PZ: -0.115, KNEE: 158, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, A0: 6, YA: 35, YF: 0.68, ELB: 5, ETW: 8, ETWR: 0, ELBR: 5,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
export const rOf = t => { t = ((t % REP) + REP) % REP; return t < 2.4 ? seg(t, 0.5, 2.0) : 1 - seg(t, 2.4, 4.3); };
const D2R = Math.PI / 180;
const rotX = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const knee = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
export function hinge(c = CAL) {
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], c.HINGE]] };
  const ank = s => [sg(s) * c.FX, c.ANK_Y, c.FZ];
  const f = y => knee(bodyX([0, y, c.PZ], hips).hip('left'), ank('left')) - c.KNEE;
  return { P: [0, bisect(f, 0.55, 0.95), c.PZ], hips, ank, D: rotX([0, -1, 0], -c.HINGE) };
}
export const H0 = hinge();
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function armY(r, s, c = CAL) {
  const g = sg(s), D = H0.D;
  const a0 = nrm(add(D, [g * Math.sin(c.A0 * D2R), 0, 0]));
  const yIn = nrm([g * Math.sin(c.YA * D2R), Math.cos(c.YA * D2R), 0]);           // Y arm in line with the spine
  const YT = slerpV(a0, yIn, c.YF);
  const a = slerpV(a0, YT, r);
  const m0 = [-g, 0, 0], np = nrm(sub(m0, mul(a, dot(m0, a))));                   // toward the midline, perpendicular to the upper arm
  const F = nrm(add(a, mul(np, Math.tan((s === 'right' ? c.ELBR : c.ELB) * D2R))));
  const n = nrm(sub(m0, mul(F, dot(m0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(armY(rOf(t), s).W), finger: t => r4(armY(rOf(t), s).finger),
  normal: t => r4(armY(rOf(t), s).normal), poleUp: t => r4(armY(rOf(t), s).pole),
  elbowTwist: t => +(sg(s) * (s === 'right' ? CAL.ETWR : CAL.ETW) * rOf(t)).toFixed(3) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(H0.ank(s)), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: r4(H0.P), hips: H0.hips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: rOf });
export const probe = { rOf, armY, H0 };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-bent-over-y-raise', name: '俯身哑铃 Y 举', nameEn: 'Bent-Over Dumbbell Y Raise',
  sourceBatch: 'fitness-b9',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'deltoids'], side: 'both', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [-0.85, 0.15, 0.5], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.3, 1.3, 2.2, 3.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
