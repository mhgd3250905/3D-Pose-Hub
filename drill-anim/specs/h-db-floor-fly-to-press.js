// h-db-floor-fly-to-press 哑铃地板飞鸟接推 (dumbbell floor fly to press) · fitness-r14 batch 15 (qua, 2026-12-06, branch qua/fitness-r14-l2).
// Lying on the back on a mat, knees bent, feet flat. A dumbbell in each hand over the chest, palms facing each other (neutral grip, handles
// along the body), arms almost straight (elbows >= 172 deg). (1) Fly: with soft elbows (~160 deg) the arms open out to the sides until the
// upper arms lightly touch the mat (palms now face up and in); (2) at the bottom the elbows bend and the forearms come up vertical, the
// upper arms staying on the mat and drawing in a little (~65 deg from the body), the forearms turning so the palms face the feet: the
// dumbbells sit at the sides of the chest (the h-db-floor-press bottom); (3) press straight back up to the start, the palms turning back
// to face each other. One rep REP s (tempo in CAL.T), 2 reps; last frame = first frame. Not the plain fly (h-db-floor-fly) nor the plain
// floor press (h-db-floor-press): the fly comes down and the press goes up.
// Body: the knees-bent supine set-up of h-db-tate-press (head -X, face +Y, body left -Z, floor feet), no solver.
// Arms closed form in the chest frame (rest coords: +Z = up from the floor, +Y = toward the head, +X = body left), left side written,
// right mirrored: upper arm a, forearm F and palm normal n are slerped between three key poses K0 (top), K1 (fly bottom), K2 (press
// bottom); n is made perpendicular to F. Hand frame, grip offsets and the dumbbell props are h-db-tate-press's (v5.grip right +
// v5.grip2 left, a spec dumbbell on each grip channel): the handle axis is perpendicular to F and n.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez, slerpV } from './_fb3h-body.mjs';

const D2R = Math.PI / 180;
export const CAL = {
  REP: 5.0,
  // per-rep keys (s): top still, fly open, touch, tuck to the chest, bottom still, press, top still
  T: [0.3, 1.9, 2.2, 3.1, 3.3, 4.6],
  TOP: [-0.17, -0.10, 1], ETOP: 176,          // K0: upper arm (inward toward the dumbbells over the chest), elbow angle
  FLY_Y: -0.12, FLY_Z: -21, EFLY: 155,         // K1: upper arm out to the side (y toward the feet), tipped FLY_Z deg below level, soft elbow
  PR_ABD: 65, PR_Z: -21,                       // K2: upper arm PR_ABD deg out from the body, FLY_Z-like tip down, forearm vertical
  LEN: 0.28, PLATE: 0.040, CX: -0.09564, CY: -0.02992, DBZ: -0.006, ETW: 1,
};
const DUR = 2 * CAL.REP;
const loc = t => ((t % CAL.REP) + CAL.REP) % CAL.REP;
const seg = (u, a, b) => ez((u - a) / (b - a));
// stage: 0..1 top->fly bottom, 1..2 fly bottom->press bottom, 2..3 press bottom->top (3 == 0)
export const stOf = t => { const u = loc(t), [a, b, c, d, e, f] = CAL.T;
  return u < a ? 0 : u < b ? seg(u, a, b) : u < c ? 1 : u < d ? 1 + seg(u, c, d) : u < e ? 2 : u < f ? 2 + seg(u, e, f) : 3; };
// pulse: 0 at the top, 1 from the fly bottom to the press bottom
export const loadOf = t => { const s = stOf(t); return s <= 1 ? s : s <= 2 ? 1 : 3 - s; };
const perp = (v, F) => nrm(sub(v, mul(F, dot(v, F))));
const bend = (a, toward, deg) => { const m = perp(toward, a), th = (180 - deg) * D2R; return nrm(add(mul(a, Math.cos(th)), mul(m, Math.sin(th)))); };
// key poses, left side
const K0 = (() => { const a = nrm(CAL.TOP), F = bend(a, [-1, 0, 0], CAL.ETOP); return { a, F, n: perp([-1, 0, 0], F) }; })();
const K1 = (() => { const z = CAL.FLY_Z * D2R, a = nrm([Math.cos(z), CAL.FLY_Y, Math.sin(z)]), F = bend(a, [0, 0, 1], CAL.EFLY); return { a, F, n: perp([0, 0, 1], F) }; })();
const K2 = (() => { const b = CAL.PR_ABD * D2R, z = CAL.PR_Z * D2R; const a = nrm([Math.sin(b) * Math.cos(z), -Math.cos(b) * Math.cos(z), Math.sin(z)]);
  return { a, F: [0, 0, 1], n: [0, -1, 0] }; })();
const KS = [K0, K1, K2, K0];
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), mir = v => nrm([g * v[0], v[1], v[2]]), st = stOf(t), i = Math.min(2, Math.floor(st)), w = st - i, A = KS[i], B = KS[i + 1];
  const a = mir(slerpV(A.a, B.a, w)), F = mir(slerpV(A.F, B.F, w)), n = perp(mir(slerpV(A.n, B.n, w)), F);
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const d = sub(a, F), SW = nrm(sub(W, S)), pp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(pp) > 1e-6 ? nrm(pp) : nrm([g, -0.3, 0]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  const H = add(add(W, mul(F, -CAL.CX)), mul(n, -CAL.CY)), ax = nrm(cross(F, n));
  return { S, E, W, F, n, a, elbow, pole, H, ax, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// hub elbowTwist compensation on the stage st (0..3), filled from the V5 elbow twist the probe reads (left side, deg)
const TW = [[0, 2.0], [0.402, 2.4], [0.854, 1.2], [1, 0.65], [1.25, 2.9], [1.75, 13.2], [2, 22.75], [2.126, 23.5], [2.48, 20.4], [2.784, 12.2], [3, 2.0]];
const twAt = p => { for (let i = 1; i < TW.length; i++) if (p <= TW[i][0]) { const [a, u] = TW[i - 1], [b, v] = TW[i]; return u + (v - u) * (p - a) / (b - a); } return TW[TW.length - 1][1]; };
const etw = (t, s) => +(-sg(s) * CAL.ETW * twAt(stOf(t))).toFixed(3);
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  poleUp: t => r4(arm(t, s).pole), ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}) });
const P = build(DUR, {
  pelvis: [0.0, 0.112, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -3]] },
  chest: { waist: [[[0, 0, 1], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.54, -0.11], heading: 90, pitch: 0, poleLow: [0.09, 0.65, 0.8] },
    right: { mode: 'floor', at: [0.54, 0.11], heading: 90, pitch: 0, poleLow: [-0.09, 0.65, 0.8] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { load: loadOf });
export const probe = { stOf, loadOf, arm, K0, K1, K2 };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: CAL.LEN, plate: CAL.PLATE, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-floor-fly-to-press', name: '哑铃地板飞鸟接推', nameEn: 'Dumbbell Floor Fly to Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'triceps'], side: 'both', pulseTrack: 'load', pulseBase: 0.35 },
  camera: { dir: [0.6, 0.8, 0.6], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.16, k: 0.88, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.05, 0, 0], size: [1.85, 1.3, 0.006] }, dbProp('right'), dbProp('left')],
  keyFrames: [0.15, 2.0, 3.2, 4.8],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.load<0.01' }, { j: 'elbow.right', min: 172, when: 'params.load<0.01' }],
    allowContact: ['back|mat', 'footL|mat', 'footR|mat', 'upperArmL|mat', 'upperArmR|mat'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
