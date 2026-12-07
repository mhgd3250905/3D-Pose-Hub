// h-db-farmer-walk 双哑铃农夫行走 (two-dumbbell farmer walk, walked in place) · fitness-b8 (Hark, 2026-12-04, branch qua/fitness-b8-hark).
// Standing tall, a heavy dumbbell in each hand at the sides (neutral grip, palms facing the thighs), arms long and a touch away from
// the body, shoulders down and back, ribs stacked over the pelvis, head and neck neutral. Walk in place with short, even steps:
// each foot rises about 10 cm and comes straight back down to its own spot, left then right, one step per second, while the pelvis
// shifts ~2 cm over the standing foot (no tilt, no side lean) and the dumbbells hang still at the sides. 8 s loop = 4 steps per leg;
// both feet are down on their spots at t = 0 = 8 s, so the loop closes (last frame = first frame). Walking in place instead of a
// path keeps the loop closed in the app's fixed camera.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver; trunk upright and rigid with
// the head. Legs: free world ankles (spot + lift path), hub IK with the knee pole ahead. Arms in rest (= chest) coordinates: upper arm
// ABD deg out, forearm the same plane with a soft ELB-deg elbow, palm toward the midline; hand frame as h-db-upright-row (fitness-b7).
// Dumbbells: the two-dumbbell set-up of h-db-cuban-press / h-db-upright-row (recipe hands native, v5.grip right + v5.grip2 left, a
// spec dumbbell on each grip channel, plate 40 mm, 0.30 m); with the palms facing in, the handles run front-back.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez } from './_fb3h-body.mjs';

const DUR = 8, STEP = 1;
export const CAL = { PY: 0.956, SHIFT: 0.02, ANK_Y: 0.084, FX: 0.10, FZ: 0.035, LIFT: 0.10, FWD: 0.015, TOE: 10, ABD: 10, ELB: 174,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const D2R = Math.PI / 180;
// lift of each leg 0..1: left steps start at 0, 2, 4, 6 s; right at 1, 3, 5, 7 s; up 0.45 s, down 0.45 s, then 0.1 s both feet down
export const liftOf = (side, t) => { const x = ((t - (side === 'left' ? 0 : STEP)) % (2 * STEP) + 2 * STEP) % (2 * STEP);
  return x < 0.45 ? ez(x / 0.45) : x < 0.9 ? ez((0.9 - x) / 0.45) : 0; };
// pelvis shift over the standing foot: left foot up -> shift right (-X), smooth half sine over each 1 s step (0 at the step ends)
const slideOf = t => { const x = ((t % (2 * STEP)) + 2 * STEP) % (2 * STEP), s = x < STEP ? -1 : 1; return s * CAL.SHIFT * Math.sin(Math.PI * (x % STEP) / STEP); };
const pelvisOf = t => [slideOf(t), CAL.PY, 0.004];
const HIP_DY = REST.hip('left')[1] - REST.pelvis[1];
const A0 = side => [sg(side) * CAL.FX, CAL.ANK_Y, CAL.FZ];
function ankleOf(side, t) { const u = liftOf(side, t); return r4(add(A0(side), [0, CAL.LIFT * u, CAL.FWD * u])); }
const foot = side => ({ mode: 'free', frame: 'world', ankle: t => ankleOf(side, t), rot: [[[1, 0, 0], t => +(CAL.TOE * liftOf(side, t)).toFixed(3)]],
  pole: t => { const P = pelvisOf(t); return r4([P[0] + sg(side) * 0.12, P[1] + HIP_DY + 0.1, 0.9]); } });
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(s) {
  const g = sg(s), a = nrm([g * Math.sin(CAL.ABD * D2R), -Math.cos(CAL.ABD * D2R), 0]);
  const F = nrm(add(a, [0, 0, Math.tan((180 - CAL.ELB) * D2R)]));      // soft elbow: forearm tipped forward
  const n0 = [-g, 0, 0], n = nrm(sub(n0, mul(F, dot(n0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(nrm([g * 0.3, 0, -1]), 0.3));                // elbow points back-out
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => { const A = arm(s); return { mode: 'free', frame: 'chest', relax: 0, wrist: r4(A.W), finger: r4(A.finger), normal: r4(A.normal), poleUp: r4(A.pole) }; };
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { leftLift: t => liftOf('left', t), rightLift: t => liftOf('right', t), step: t => Math.max(liftOf('left', t), liftOf('right', t)) });
export const probe = { liftOf, slideOf, ankleOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-farmer-walk', name: '双哑铃农夫行走', nameEn: 'Dumbbell Farmer Walk (in Place)',
  sourceBatch: 'fitness-b8',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['forearms', 'trapUpper'], side: 'both', pulseTrack: 'step', pulseBase: 0.4 },
  camera: { dir: [-0.5, 0.12, 0.866], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 0.45, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 0.45,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0, 0.45, 1, 1.45],
  qa: { pins: [{ c: 'footR', when: 'params.rightLift<0.001' }, { c: 'footL', when: 'params.leftLift<0.001' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
