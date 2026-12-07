// h-db-renegade-row 哑铃俯撑划船 (dumbbell renegade row) · fitness-r14 batch 3 (qua, 2026-12-06, branch qua/fitness-r14).
// High plank with each hand on a dumbbell standing on the mat (hex plates, a flat face down, handles along the body, palms facing each
// other), feet a little wider than the hips, body in one straight line. One side rows its dumbbell up to the side of the ribs, the
// elbow travelling back close to the body and the forearm hanging straight down, then puts it back on the same spot; then the other side.
// The pelvis and trunk do not move (hips square, no sag), the supporting arm stays straight (elbow 175.5 deg). Right first, 3 s a side:
// 0.3 s still, 1.0 s pull, 0.4 s top, 1.0 s lower, 0.3 s still; 6 s = one rep each side, first frame = last frame.
// Closed form on the training-human-v3-armfix rest, no solver. Plank frame as h-plank-alternating-arm-reach / _floor-pushup-r1
// (head toward -X, face -Y, +Z = body left, floor y = 0): hips {up -X, front -Y} pitched PITCH about world Z; pelvis (x, y), pitch and
// the ankle x are solved (4-D Newton, solveBody) so that the supporting arm reaches the planted wrist with elbow 175.5 deg, the legs reach
// the floor-mode feet with knees 175 deg, the shoulder sits right over the wrist and shoulder - hip - ankle is one straight line.
// Arm (world): upper arm a(p) = slerp(a0 -> A_TOP), forearm F(p) = slerp(F0 -> straight down), W = S + UA a + FA F (p = pull progress),
// so the forearm stays about vertical over the whole pull; palm n medial (neutral grip). Dumbbells: the two-hand grip set-up of
// h-db-squat-press (recipe hands native, v5.grip right + v5.grip2 left, a spec dumbbell on each hand's grip channel); plate 55 mm,
// turned 30 deg about the handle so a flat hex face sits on the mat; the planted wrist is placed so the handle centre is at HC
// (plate apothem above the floor), i.e. the dumbbell rests on the mat and does not slide while it carries the body.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, reach, ez, slerpV } from './_fb3h-body.mjs';
import { legLen, D2R } from './_fr14q.mjs';
import { footH } from './_fr14q2.mjs';

const DUR = 6, SIDE = 3;
export const CAL = { HCZ: 0.185, HCX: 0, PLATE: 0.055, ELB0: 175.5, KNEE: 175, FZ: 0.16, FP: 66, SX: 0,
  A_TOP: [0.93, 0.30, 0.12], POLE0: [1, 0.25, 0], CX: -0.09564, CY: -0.02992, DBZ: -0.006, ROLL: 30, ETW: 1.2, AY: 0.240 };
const AP = CAL.PLATE * Math.cos(Math.PI / 6);   // hex apothem: handle centre height with a flat face on the mat
const seg = (t, a, b) => ez((t - a) / (b - a));
// pull progress of side s (right rows 0-3 s, left 3-6 s)
export const pOf = (t, s) => { t = ((t % DUR) + DUR) % DUR; const o = s === 'right' ? 0 : SIDE; t -= o; if (t < 0 || t > SIDE) return 0;
  return t < 1.5 ? seg(t, 0.3, 1.3) : 1 - seg(t, 1.7, 2.7); };
const hipsOf = th => ({ up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], th]] });
const medial = s => [0, 0, -sg(s)], DOWN = [0, -1, 0];
// hand frame (world) from forearm F and palm normal n, as _fr14q armTo
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function handFrame(s, F, n0) {
  const n = nrm(sub(n0, mul(F, dot(n0, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { n, xL, yL, zL, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// dumbbell handle centre for wrist W and hand frame (prop offset [+-CX, CY, DBZ] in the hand bone frame)
const handleOf = (s, W, H) => add(W, add(add(mul(H.xL, s === 'left' ? -CAL.CX : CAL.CX), mul(H.yL, CAL.CY)), mul(H.zL, CAL.DBZ)));
const HC = s => [CAL.HCX, AP + 0.0005, sg(s) * CAL.HCZ];
// 4-D Newton: pelvis x, y, pitch, ankle x for planted wrists W (both sides symmetric)
function solveBody(W) {
  const ARM = reach(UA, FA, CAL.ELB0), LEG = legLen(CAL.KNEE), AY = CAL.AY;   // round 1: footH(66) = 0.162 left the knees at 151 deg; the engine floor foot (heading -90, pitch 66) puts the ankle at y 0.240 (read)
  const F = v => { const [px, py, th, ax] = v, B = bodyX([px, py, 0], hipsOf(th)), S = B.shoulder('right'), H = B.hip('right');
    const Sc = mul(add(B.shoulder('left'), S), 0.5), Hc = mul(add(B.hip('left'), H), 0.5), u = nrm(sub(Hc, Sc)), w = nrm(sub([ax, AY, 0], Hc));
    return [len(sub(S, W)) - ARM, len(sub(H, [ax, AY, -CAL.FZ])) - LEG, S[0] - (W[0] + CAL.SX), u[1] * w[0] - u[0] * w[1]]; };
  let v = [0.38, 0.47, -20, 1.19];
  for (let it = 0; it < 50; it++) { const f0 = F(v), J = [0, 1, 2, 3].map(j => { const v2 = v.slice(); v2[j] += 1e-7; return F(v2).map((x, k) => (x - f0[k]) / 1e-7); });
    const A = f0.map((b, r) => [...J.map(c => c[r]), b]);
    for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < 4; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let q = c; q <= 4; q++) A[r][q] -= k * A[c][q]; } }
    const d = A.map((r, i) => r[4] / r[i]); v = v.map((x, i) => x - d[i]); if (d.reduce((a, b) => a + Math.abs(b), 0) < 1e-12) break; }
  return { P: [v[0], v[1], 0], PITCH: v[2], AX: v[3], AY };
}
// planted wrist so that the handle centre lands on HC (fixed point: wrist -> body -> elbow / forearm -> wrist)
function plant() {
  let W = add(HC('right'), [0, 0.0956, -0.0299]), body, E0, F0, H;
  for (let it = 0; it < 30; it++) {
    body = solveBody(W); const S = bodyX(body.P, hipsOf(body.PITCH)).shoulder('right');
    E0 = midJoint(S, W, UA, FA, add(S, mul(nrm(CAL.POLE0), 0.4))); F0 = nrm(sub(W, E0)); H = handFrame('right', DOWN, medial('right'));
    const Wn = add(W, sub(HC('right'), handleOf('right', W, H)));
    if (len(sub(Wn, W)) < 1e-9) { W = Wn; break; } W = Wn;
  }
  return { W, ...body };
}
export const BODY = plant();
const HIPS = hipsOf(+BODY.PITCH.toFixed(4)), PEL = r4(BODY.P), BX = bodyX(PEL, HIPS);
const mirror = v => [v[0], v[1], -v[2]];
const W0 = s => s === 'right' ? BODY.W : mirror(BODY.W);
function arm(t, s) {
  const g = sg(s), S = BX.shoulder(s), Wp = W0(s), p = pOf(t, s);
  const pole0 = add(S, mul(nrm(CAL.POLE0), 0.4));
  const E0 = midJoint(S, Wp, UA, FA, pole0), a0 = nrm(sub(E0, S)), F0 = nrm(sub(Wp, E0));
  const aT = nrm([CAL.A_TOP[0], CAL.A_TOP[1], g * CAL.A_TOP[2]]);   // top upper arm: back toward the feet, up, A_TOP[2] outward (elbow just outside the ribs)
  const a = slerpV(a0, aT, p), F = slerpV(F0, [0, -1, 0], p);
  const E = add(S, mul(a, UA)), W = p < 1e-6 ? Wp : add(E, mul(F, FA));
  const Hf = handFrame(s, DOWN, medial(s));   // hand axis kept vertical (wrist <= 2.5 deg off the forearm) so the handle stays level: round 1 had the
  // planted handle tilted 2.3 deg with the forearm and the plate corners 6 mm into the mat
  const perp = sub(sub(E, S), mul(nrm(sub(W, S)), dot(sub(E, S), nrm(sub(W, S))))), pl = len(perp);
  const pole = add(E, pl > 0.03 ? mul(nrm(perp), 0.3) : mul(nrm(sub(pole0, S)), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  return { S, E, W, F, a, n: Hf.n, finger: Hf.finger, normal: Hf.normal, pole, elbow, p };
}
const etw = (t, s) => { if (!CAL.ETW) return 0; const f = 180 - arm(t, s).elbow; return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f)).toFixed(3); };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  pole: t => r4(arm(t, s).pole), ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}) });
const foot = s => ({ mode: 'floor', at: r4([BODY.AX, sg(s) * CAL.FZ]), heading: -90, pitch: CAL.FP, pole: r4([0.80, 0.0, sg(s) * CAL.FZ]) });
const P = build(DUR, {
  pelvis: PEL, hips: HIPS, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { pull: t => Math.max(pOf(t, 'left'), pOf(t, 'right')) });
export const probe = { pOf, arm, BODY, HC };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: CAL.PLATE, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ],
  rot: [[[1, 0, 0], CAL.ROLL], [[0, 1, 0], -90]] });
export default {
  id: 'h-db-renegade-row', name: '哑铃俯撑划船', nameEn: 'Dumbbell Renegade Row',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'rhomboids', 'abs', 'deltoids'], side: 'both', pulseTrack: 'pull', pulseBase: 0.3 },
  camera: { dir: [-0.5, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.14, k: 1, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 780, cx: 512, cy: 520 },
  stillAt: 1.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.0, 1.5, 4.5, 5.9],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
