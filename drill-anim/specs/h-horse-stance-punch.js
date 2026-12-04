// h-horse-stance-punch 马步交替冲拳 (horse stance alternating punch) · fitness-b10 (Hark, 2026-12-04, branch qua/fitness-b10-hark).
// Wide horse stance held still (feet about twice shoulder width, toes slightly out, knees bent over the toes, upper body tall). Both
// fists start chambered at the sides of the waist (elbows back). Punch the right fist straight forward at chest height until the elbow
// is straight, pause, pull it back to the waist; then the left. Hips and legs stay still, no twisting, head and neck in line.
// 8 s loop = right then left, 4 s each: still 0-0.4 s, punch 0.4-1.3 s, hold 1.3-1.8 s, back 1.8-3.0 s, still 3.0-4.0 s;
// t = 0 = 8 s (both fists chambered, loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. No horse-stance base spec
// exists on main or on any branch, so the stance is built here: pelvis straight down from rest by the height that gives knee angle
// KNEE at the planted ankles (bisect), feet turned TOE deg out, knees toward the toes (pole). Chest = rest (no waist turn).
// Arms in rest (= chest) coordinates: the wrist slides on a straight line from the chamber point W0 (side of the waist) to the punch
// point W1 (in front of the chest, elbow ~175 deg); elbow by two-bone IK with the pole below and out; vertical fist (palm toward the
// midline, thumb up) throughout. Fists: V5-only finger pose SHAPES.fist (drill-anim/lib/flare2-r2.mjs) per frame through v5r2, as the
// knuckle fists of t-kneeling-fist-plank (floorFist there).
// Round 2: round 1 read V5 elbow pinch 0.678 (hub 0.807) with the V5 elbow rolled -80..-99 deg off the hinge; the hub forearm roll
// elbowTwist = -side x TW(p) (table from the round-1 readings) brings it to ~0: V5 0.824 (worst, left punch hold), hub 0.961. Knee pole
// moved out (KPX) so the knees track over the toes (knee off the toe line -98 -> -22 mm).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, win, bisect, bodyX, midJoint, lerp } from './_fb3h-body.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';

const DUR = 8, SIDE = 4;
export const CAL = { FX: 0.33, FZ: 0.02, ANK_Y: 0.084, KNEE: 118, TOE: 14, PZ: 0.0, KPX: 1.1,
  W0: [0.225, 1.06, 0.13], W1: [0.07, 1.335, 0.463], POLE: [0.15, -1, -0.8] };
const D2R = Math.PI / 180;
export const pOf = (t, s) => { const u = ((t % DUR) + DUR) % DUR, x = u - (s === 'right' ? 0 : SIDE); if (x < 0 || x >= SIDE) return 0;
  return x < 1.8 ? win(x, 0.4, 1.3) : 1 - win(x, 1.8, 3.0); };
const knee = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
const ank = s => [sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ];
export const PY = bisect(y => knee(bodyX([0, y, REST.pelvis[2] + CAL.PZ], hips).hip('left'), ank('left')) - CAL.KNEE, 0.55, 0.95);
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function armP(p, s, c = CAL) {
  const g = sg(s), m = v => [g * v[0], v[1], v[2]];
  const S = REST.shoulder(s), W = lerp(m(c.W0), m(c.W1), p);
  const pole = add(S, m(c.POLE)), E = midJoint(S, W, UA, FA, pole);
  const F = nrm(sub(W, E)), m0 = [-g, 0, 0], n = nrm(sub(m0, mul(F, dot(m0, F))));   // palm toward the midline (vertical fist)
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const elb = 180 - Math.acos(dot(nrm(sub(S, E)), F)) / D2R;
  return { S, E, W, F, n, pole: add(E, mul(nrm(sub(pole, E)), 0.3)), finger: R(PF[s][0]), normal: R(PF[s][1]), elbowDeg: 180 - elb };
}
// round 2: hub forearm roll that cancels the V5 elbow twist read in round 1 (deg vs punch progress p; reading shifts by + side x value)
const TW = [[0, 80], [0.4, 99], [0.75, 84], [0.97, 36], [1, 15]];
export const twOf = p => { for (let i = 1; i < TW.length; i++) if (p <= TW[i][0]) { const [a, x] = TW[i - 1], [b, y] = TW[i]; return x + (y - x) * (p - a) / (b - a); } return TW[TW.length - 1][1]; };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, elbowTwist: t => +(-sg(s) * twOf(pOf(t, s))).toFixed(3), wrist: t => r4(armP(pOf(t, s), s).W), finger: t => r4(armP(pOf(t, s), s).finger),
  normal: t => r4(armP(pOf(t, s), s).normal), poleUp: t => r4(armP(pOf(t, s), s).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(ank(s)), rot: [[[0, 1, 0], sg(s) * CAL.TOE]],
  pole: r4([sg(s) * CAL.KPX, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: r4([0, PY, REST.pelvis[2] + CAL.PZ]), hips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { punch: t => Math.max(pOf(t, 'left'), pOf(t, 'right')) });
export const probe = { pOf, armP, PY };
export default {
  id: 'h-horse-stance-punch', name: '马步交替冲拳', nameEn: 'Horse Stance Alternating Punch',
  sourceBatch: 'fitness-b10',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.fist), right: perFrame(DUR, () => SHAPES.fist) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'adductors', 'deltoids', 'obliques'], side: 'both', pulseTrack: 'punch', pulseBase: 0.45 },
  camera: { dir: [-0.45, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1.5, 5.5],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
