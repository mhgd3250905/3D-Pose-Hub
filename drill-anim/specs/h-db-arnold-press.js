// h-db-arnold-press 站姿双哑铃阿诺德推举 (standing dumbbell Arnold press, two light dumbbells) · fitness-b6 (Hark, 2026-12-04, branch qua/fitness-b6-hark).
// Standing tall, a dumbbell in each hand held in front of the shoulders at chin height, elbows bent and in front of the body, palms
// facing the body (handles across). Press up while turning the palms forward: the elbows swing out to the sides as the forearms
// rotate (palms toward the body -> facing in -> forward), reaching the side of the head with palms forward, then keep pressing to
// straight arms overhead; lower the same way, turning the palms back toward the body. 2 reps in 10 s: 0.6 s still, 2.0 s up,
// 0.5 s hold, 1.7 s down, 0.2 s still per 5 s rep.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver; trunk, pelvis and feet still,
// head rigid with the chest (neck neutral). Body, feet and the two-dumbbell grip set-up are those of h-db-cuban-press (fitness-b5):
// recipe hands native, v5.grip right + v5.grip2 left, spec dumbbell on each hand's grip channel (plate 40 mm, length 0.30 m).
// Arm, in rest (= chest) coordinates, from one up progress s (0..1):
//   upper arm a: s 0..0.5 slerp from A0 (flexed ~45 deg forward, elbows in front of the chest) to straight out to the side (level);
//                s 0.5..1 abducted 90 -> ATOP in the frontal plane (as the Cuban press);
//   elbow (interior) angle e: E0 -> 90 (s 0..0.5) -> ETOP (s 0.5..1); forearm F in the plane of a and up;
//   palm n: turned TH = 180 * min(1, s / ROT) about the forearm, toward the body -> medial -> forward.
// Hand bone frame from F and n as h-db-cuban-press (right local -X -> F, left local +X -> F, local -Y -> n).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV, rotV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, A0: [0.15,-0.70,0.70], E0: 55, TH0: 60, THEND: 171, PSI: 8, ATOP: 166, ETOP: 173, ROT: 0.6, DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
export const sOf = t => { t = ((t % REP) + REP) % REP; return t < 3.1 ? seg(t, 0.6, 2.6) : 1 - seg(t, 3.1, 4.8); };
const D2R = Math.PI / 180;
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function arm(t, s) {
  const g = sg(s), x = sOf(t);
  let a, e;
  if (x < 0.5) { const k = x / 0.5; a = slerpV(nrm([g * CAL.A0[0], CAL.A0[1], CAL.A0[2]]), [g, 0, 0], k); e = CAL.E0 + (90 - CAL.E0) * k; }
  else { const k = (x - 0.5) / 0.5, al = (90 + (CAL.ATOP - 90) * k) * D2R; a = [g * Math.sin(al), -Math.cos(al), 0]; e = 90 + (CAL.ETOP - 90) * k; }
  const up = [0, 1, 0], b = nrm(sub(up, mul(a, dot(up, a)))), be = (180 - e) * D2R;
  const F = add(mul(a, Math.cos(be)), mul(b, Math.sin(be)));
  const th = (CAL.TH0 + (180 - CAL.TH0) * Math.min(1, x / CAL.ROT) - (180 - CAL.THEND) * Math.max(0, (x - CAL.ROT) / (1 - CAL.ROT))) * D2R;
  let n = add(mul([0, 0, -1], Math.cos(th)), mul([-g, 0, 0], Math.sin(th)));
  n = nrm(sub(n, mul(F, dot(n, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pole = add(E, rotV(mul(nrm(perp), -0.3), a, g * CAL.PSI * Math.max(0, (x - 0.5) / 0.5)));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { press: sOf });
export const probe = { sOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-arnold-press', name: '站姿双哑铃阿诺德推举', nameEn: 'Standing Dumbbell Arnold Press',
  sourceBatch: 'fitness-b6',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps', 'trapezius'], side: 'both', pulseTrack: 'press', pulseBase: 0.35 },
  camera: { dir: [-0.42, 0.1, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.6, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.6,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.3, 1.3, 1.9, 2.8],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
