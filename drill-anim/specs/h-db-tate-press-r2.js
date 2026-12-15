// h-db-tate-press 哑铃泰特推举 (dumbbell Tate press) · fitness-r14 batch 4 (qua, 2026-12-06, branch qua/fitness-r14).
// Lying on the back on a mat, knees bent, feet flat. A dumbbell in each hand pressed straight up over the chest (elbows >= 172 deg),
// palms toward the feet, the two dumbbells end to end (handles in one line across the body, inner ends facing each other).
// Bend the elbows OUT to the sides: the forearms tip in toward the midline, so the dumbbells turn inner-end-down and come in and down
// until the inner plates lightly touch the lower chest; the upper arms stay up (the elbows only drift out and a little toward the feet,
// no lowering of the upper arms to the floor as in h-db-floor-press); then straighten the elbows back to the start. Not toward the
// forehead (h-db-floor-skull-crusher). 2 reps in 7 s: 0.3 s top, 1.4 s lower, 0.3 s touch, 1.2 s press, 0.3 s top per 3.5 s rep.
// Body: knees-bent supine position with the head, upper back and pelvis at mat height and both feet planted.
// Arms closed form in the chest frame (rest coords: +Z = up from the floor, +Y = toward the head, +X = body left): upper arm a and
// forearm F each slerp from TOP (arm straight, slightly toward the feet) to BOT, palm normal n = toward the feet (-Y) made
// perpendicular to F, so the handle axis (perpendicular to F and n) is across the body at the top and tips inner-end-down with F.
// BOT is solved from the touch point: inner dumbbell end at (+-IX, ., ZB) with the forearm tipped PSI deg in from vertical, wrist and
// elbow follow, and the elbow's distance along the body (toward the feet) is set so |elbow - shoulder| = UA.
// Dumbbells: the two-hand grip set-up of h-db-squat-press (v5.grip right + v5.grip2 left, a spec dumbbell on each grip channel).
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez, slerpV } from './_fb3h-body.mjs';

const DUR = 7, REP = 3.5, D2R = Math.PI / 180;
export const CAL = { IX: 0.05, ZB: 0.1405, PSI: 55, TOP: [0, -0.16, 1], ETOP: 176, LEN: 0.28, PLATE: 0.040,
  CX: -0.09564, CY: -0.02992, DBZ: -0.006 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// p = 0 top (arms straight), 1 bottom (dumbbells on the chest)
export const pOf = t => { t = loc(t); return t < 1.85 ? seg(t, 0.3, 1.7) : 1 - seg(t, 2.0, 3.2); };
const GO = [CAL.CX, CAL.CY];   // handle centre in the hand frame: along F by -CX, along n by -CY
// bottom, left-side coordinates (lateral = +X)
function bottom() {
  const S = REST.shoulder('left'), ps = CAL.PSI * D2R;
  const F = [-Math.sin(ps), 0, Math.cos(ps)], n = [0, -1, 0], ax = [-Math.cos(ps), 0, -Math.sin(ps)];   // ax: toward the inner end (in and down)
  const IN = [CAL.IX, 0, CAL.ZB], H = sub(IN, mul(ax, CAL.LEN / 2));
  const W = sub(sub(H, mul(F, -GO[0])), mul(n, -GO[1])), E0 = sub(W, mul(F, FA));
  const dx = E0[0] - S[0], dz = E0[2] - S[2], dy = -Math.sqrt(Math.max(0, UA * UA - dx * dx - dz * dz));
  const E = [E0[0], S[1] + dy, E0[2]];
  return { a: nrm(sub(E, S)), F, E, y: E[1] };
}
const BOT = bottom();
const aTop = nrm(CAL.TOP);
// straight-ish top: forearm 4 deg in from the upper arm toward the midline
const fTop = (() => { const m = nrm(sub([-1, 0, 0], mul(aTop, dot([-1, 0, 0], aTop)))), th = (180 - CAL.ETOP) * D2R; return add(mul(aTop, Math.cos(th)), mul(m, Math.sin(th))); })();
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), mir = v => nrm([g * v[0], v[1], v[2]]), p = pOf(t);
  const a = mir(slerpV(aTop, BOT.a, p)), F = mir(slerpV(fTop, BOT.F, p));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const n0 = [0, -1, 0], n = nrm(sub(n0, mul(F, dot(n0, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const d = sub(a, F), SW = nrm(sub(W, S)), perp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(perp) > 1e-6 ? nrm(perp) : nrm([g, -0.3, 0]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  const H = add(add(W, mul(F, -CAL.CX)), mul(n, -CAL.CY)), ax = nrm(cross(F, n));
  return { S, E, W, F, n, a, elbow, pole, H, ax, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// Compensate the forearm's axial roll as the handles turn inward. Interpolate on
// press progress so both repetitions and both directions use the same calibration.
const TW = [[0, -6.2], [.013, -0.8], [.034, 4.1], [.067, 8.9], [.16, 11.7],
  [.318, 14.8], [.5, 17.7], [.683, 20.7], [.867, 24.2], [.95, 27.5], [1, 29.5]];
const twAt = p => { for (let i = 1; i < TW.length; i++) if (p <= TW[i][0]) { const [a, u] = TW[i - 1], [b, v] = TW[i]; return u + (v - u) * (p - a) / (b - a); } return TW[TW.length - 1][1]; };
const etw = (t, s) => +(sg(s) * twAt(pOf(t))).toFixed(3);
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  poleUp: t => r4(arm(t, s).pole), elbowTwist: t => etw(t, s) });
const P = build(DUR, {
  pelvis: [0, 0.10517635616741064, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -4]] },
  chest: { body: [[[0, 0, 1], -5.878107890025911]], waist: [[[0, 0, 1], 13.217504203294482]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.54, -0.11], heading: 90, pitch: 0, poleLow: [0.09, 0.65, 0.8] },
    right: { mode: 'floor', at: [0.54, 0.11], heading: 90, pitch: 0, poleLow: [-0.09, 0.65, 0.8] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { load: pOf });   // pulse = lowering progress (rises on the way down, peaks at the touch, falls on the press) for the cue points
export const probe = { pOf, arm, BOT };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: CAL.LEN, plate: CAL.PLATE, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-tate-press-r2', revisionOf: 'h-db-tate-press', name: '哑铃泰特推举', nameEn: 'Dumbbell Tate Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['triceps'], side: 'both', pulseTrack: 'load', pulseBase: 0.35 },
  camera: { dir: [0.65, 0.55, 0.85], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.16, k: 0.88, drift: 0, at: 1.85, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  stillAt: 1.85,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.05, 0, 0], size: [1.85, 0.84, 0.006] }, dbProp('right'), dbProp('left')],
  keyFrames: [0.15, 1.0, 1.85, 6.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.load<0.01' }, { j: 'elbow.right', min: 172, when: 'params.load<0.01' }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
