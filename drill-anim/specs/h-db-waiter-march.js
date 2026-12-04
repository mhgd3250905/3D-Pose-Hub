// h-db-waiter-march 单手过头托哑铃原地踏步 (single-arm overhead dumbbell waiter march) · fitness-b4 (Hark, 2026-12-04, branch
// qua/fitness-b4-hark).
// Standing tall, the RIGHT hand holds one dumbbell overhead: arm straight up, elbow locked, wrist right over the shoulder, neutral grip
// (palm facing the head, thumb back), so the dumbbell's handle runs front-back and the dumbbell stays level and still the whole time.
// The knees lift in turn to hip height (thigh level, shin hanging straight down), tempo 2-0-2 (up 2 s, down 2 s): left 0-4 s, right
// 4-8 s. The pelvis slides ~3 cm over the standing foot as the other knee rises (no tilt), the trunk stays upright (no side lean).
// The free left arm hangs relaxed at the side. 8 s loop = one lift per leg; the app mirrors for the other hand.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver.
// Dumbbell: the grip1 one-hand dumbbell set-up of deltoids-B-lfx2 / h-suitcase-march-lfx1 (main): recipe hands native, v5.grip right
// (V5 fingers and thumb wrapped once round a 32 mm handle on the hand bone +Z axis at cx/cy), the spec dumbbell attached to rightHand
// on that channel (plate radius 40 mm, length 0.30 m, centred on the fist along the handle).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, keys, REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, ez, reach } from './_fb3h-body.mjs';

const DUR = 8;
export const CAL = { PY: 0.956, SHIFT: 0.03, ANK_Y: 0.084, FX: 0.095, FZ: 0.035, TOE: 9, ELB: 172, DBZ: -0.006 };
// lift of each leg 0..1 (cosine 2 s up, 2 s down, no hold); left first
const liftOf = (side, t) => { const x = ((t - (side === 'left' ? 0 : 4)) % DUR + DUR) % DUR; return x < 2 ? ez(x / 2) : x < 4 ? ez((4 - x) / 2) : 0; };
// pelvis slide toward the standing foot: leads the lift (full by 0.7 s), back to centre by the time the foot is down
const slideOf = t => { const x = ((t % 4) + 4) % 4, s = t % 8 < 4 ? -1 : 1;   // left lift -> slide right (-X), right lift -> slide left
  return s * CAL.SHIFT * (x < 0.7 ? ez(x / 0.7) : x < 3.3 ? 1 : ez((4 - x) / 0.7)); };
const pelvisOf = t => [slideOf(t), CAL.PY, 0.004];
const HIP_DY = REST.hip('left')[1] - REST.pelvis[1];
// planted ankle spot; raised ankle = spot + (thigh flex phi, knee flex phi: the shin stays vertical) path difference, so it is the
// spot at u = 0 and thigh level / shin vertical at u = 1 (knee at hip height)
const A0 = side => [sg(side) * CAL.FX, CAL.ANK_Y, CAL.FZ];
function ankleOf(side, t) {
  const u = liftOf(side, t), f = Math.PI / 2 * u;
  const d = [0, TH * (1 - Math.cos(f)), TH * Math.sin(f)];
  const a = add(A0(side), d); a[0] += slideOf(t) * u;   // the raised foot travels with the pelvis
  return r4(a);
}
const foot = side => ({ mode: 'free', frame: 'world', ankle: t => ankleOf(side, t), rot: [[[1, 0, 0], t => +(CAL.TOE * liftOf(side, t)).toFixed(3)]],
  pole: t => { const P = pelvisOf(t); return r4([P[0] + sg(side) * 0.12, P[1] + HIP_DY + 0.1, 0.9]); } });
// right arm: straight up from the shoulder (chest frame = rest coordinates; the chest only translates with the pelvis)
const L = reach(UA, FA, CAL.ELB);
const RS = REST.shoulder('right');
// hand bone rotation R: local -X (along the fingers) -> world up, local -Y (palm) -> +X (toward the head), local +Z (thumb) -> -Z (back);
// finger / normal = R applied to the engine's palm-frame vectors (drill-anim/lib/grip.mjs PF.right), so the bone quaternion is R
const Rm = v => [-v[1], -v[0], -v[2]];
const PF = [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]];
const rightHand = { mode: 'free', frame: 'chest', relax: 0, wrist: r4(add(RS, [0, L, 0])), finger: r4(Rm(PF[0])), normal: r4(Rm(PF[1])),
  poleUp: r4(add(RS, [-0.21, UA, -0.21])) };   // elbow points out-back (elbow pit toward the head-front)
// left arm: hangs by the side, 8 deg out, soft 12 deg elbow, palm toward the thigh
const LS = REST.shoulder('left'), D2R = Math.PI / 180;
const ua = nrm([Math.sin(8 * D2R), -Math.cos(8 * D2R), 0]), fa = nrm([Math.sin(8 * D2R), -Math.cos(12 * D2R), Math.sin(12 * D2R)]);
const LE = add(LS, mul(ua, UA)), LW = add(LE, mul(fa, FA));
const leftHand = { mode: 'free', frame: 'chest', relax: 0.6, wrist: r4(LW), finger: r4(fa), normal: [-1, 0, 0], poleUp: r4(add(LE, [0.05, 0.02, -0.3])) };
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: leftHand, right: rightHand },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { leftLift: t => liftOf('left', t), rightLift: t => liftOf('right', t), lift: t => Math.max(liftOf('left', t), liftOf('right', t)) });
export const probe = { liftOf, slideOf, ankleOf, pelvisOf, L };
export default {
  id: 'h-db-waiter-march', name: '单手过头托哑铃原地踏步', nameEn: 'Single-Arm Overhead Dumbbell Waiter March',
  sourceBatch: 'fitness-b4',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'obliques', 'hip-flexors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [-0.5, 0.12, 0.866], fit: ['head', 'rightPalm', 'rightElbow', 'leftPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.040, attach: 'rightHand', offset: [-0.09564, -0.02992, CAL.DBZ], rot: [[[0, 1, 0], -90]] }],
  keyFrames: [0, 1, 2, 3, 4, 5, 6, 7],
  qa: { pins: [{ c: 'footR', when: 'params.rightLift<0.001' }, { c: 'footL', when: 'params.leftLift<0.001' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
