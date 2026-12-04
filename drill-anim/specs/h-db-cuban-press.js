// h-db-cuban-press 哑铃古巴推举 (dumbbell Cuban press, two light dumbbells) · fitness-b5 (Hark, 2026-12-04, branch qua/fitness-b5-hark).
// Standing tall, a light dumbbell in each hand, arms hanging in front of the thighs (overhand grip, palms back, handles across).
// 1) Pull the elbows up and out to shoulder height (upper arms level, elbows 90 deg, forearms hanging straight down, dumbbells under the
//    elbows); 2) turn the forearms up about the level upper arms (down -> forward -> up) until they stand vertical, palms forward,
//    dumbbells beside the head; 3) press both dumbbells overhead to straight arms; then go back the same way (lower to 90/90, turn the
//    forearms down, lower the elbows). One rep in 10 s: row 1.5 s, pause 0.3 s, turn 1.3 s, press 1.4 s, hold 0.5 s, and back.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Trunk, pelvis and feet are still;
// the head is rigid with the chest (neck neutral). Each arm is built from an arm frame in rest (= chest) coordinates:
//   row  : upper arm abducted ALPHA (10 -> 90 deg) in a plane tilted forward PHI (25 -> 0 deg, 1 - r^2), elbow 180 - ALPHA, so the forearm stays
//          parallel to the (tilted) vertical and hangs straight down at the top;
//   turn : forearm and palm rotate -180 deg about world X (the level upper arm's axis): down -> forward -> up; the handle (thumb line)
//          is that axis, so it stays across the body;
//   press: upper arm abducted 90 -> ALPHA_TOP in the frontal plane, elbow 90 -> ELB_TOP, palm forward.
// Hand bone frame from forearm F and palm n as in h-db-waiter-march (drill-anim/lib/grip.mjs PF): right local -X -> F, left local +X -> F,
// local -Y -> n. Dumbbells: the grip1 set-up of deltoids-B-lfx2 / h-suitcase-march-lfx1 / h-db-waiter-march on BOTH hands: recipe hands
// native, v5.grip right + v5.grip2 left (V5 fingers and thumb wrapped round the 32 mm handle channel on the hand bone +Z axis), and a spec
// dumbbell attached to each hand on that channel (plate radius 40 mm, length 0.30 m).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez } from './_fb3h-body.mjs';

const DUR = 10;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, A0: 10, PHI0: 25, ATOP: 166, ETOP: 173, DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
// phase progress: row r, turn q, press p (each 0..1)
const seg = (t, a, b) => ez((t - a) / (b - a));
function phase(t) {
  t = ((t % DUR) + DUR) % DUR;
  if (t < 5.25) return { r: seg(t, 0.5, 2.0), q: seg(t, 2.3, 3.6), p: seg(t, 3.6, 5.0) };
  return { r: 1 - seg(t, 8.2, 9.6), q: 1 - seg(t, 6.9, 8.2), p: 1 - seg(t, 5.5, 6.9) };
}
const D2R = Math.PI / 180;
const rotX = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// arm state in rest coordinates: a = upper arm, F = forearm, n = palm
function arm(t, s) {
  const g = sg(s), { r, q, p } = phase(t);
  let a, F, n, b;
  if (p > 0) {                       // press (frontal plane), palm forward
    const al = (90 + (CAL.ATOP - 90) * p) * D2R, be = (90 + (180 - CAL.ETOP - 90) * p) * D2R;
    a = [g * Math.sin(al), -Math.cos(al), 0]; b = [g * Math.cos(al), Math.sin(al), 0];
    F = add(mul(a, Math.cos(be)), mul(b, Math.sin(be))); n = [0, 0, 1];
  } else if (q > 0) {                // turn about the level upper arm (world X)
    a = [g, 0, 0]; F = rotX([0, -1, 0], -180 * q); n = rotX([0, 0, -1], -180 * q); b = mul(F, -1);
  } else {                           // row: forearm parallel to the tilted vertical
    const al = (CAL.A0 + (90 - CAL.A0) * r) * D2R, ph = CAL.PHI0 * (1 - r * r);
    a = rotX([g * Math.sin(al), -Math.cos(al), 0], -ph); F = rotX([0, -1, 0], -ph); n = rotX([0, 0, -1], -ph);
  }
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  // elbow pole: away from the forearm, perpendicular to the upper arm
  const perp = sub(F, mul(a, dot(F, a))), pole = add(E, mul(nrm(perp), -0.3));
  // hand bone rotation: local finger axis -> F, local -Y -> n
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
}, { press: t => { const x = phase(t); return Math.max(x.r * 0.4, x.q * 0.7, x.p); } });
export const probe = { phase, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-cuban-press', name: '哑铃古巴推举', nameEn: 'Dumbbell Cuban Press',
  sourceBatch: 'fitness-b5',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'rotator-cuff', 'trapezius'], side: 'both', pulseTrack: 'press', pulseBase: 0.35 },
  camera: { dir: [-0.42, 0.1, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 5.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 3.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.3, 2.1, 3.0, 5.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
