// h-db-side-bend 单手哑铃站姿侧屈 (standing one-dumbbell side bend) · fitness-b9 (Hark, 2026-12-04, branch qua/fitness-b9-hark).
// Standing tall, feet hip width, a dumbbell in the right hand hanging at the side (neutral grip, palm toward the thigh), the left arm
// relaxed along the left side of the trunk. Keeping the hips square and still, bend sideways at the waist toward the dumbbell, so the
// dumbbell slides straight down the outside of the right thigh, pause, then come back up to tall by pulling with the left side of the
// waist. Trunk and head move as one (neck neutral), no twisting, no leaning forward or back. 10 s loop = 2 reps x 5 s: still 0-0.5 s,
// bend 0.5-2.0 s, pause 0.4 s, up 2.4-4.3 s, still 0.7 s; t = 0 = 10 s upright (loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Body as h-db-farmer-walk
// (fitness-b8) with both feet planted (no steps): pelvis fixed, the chest (and head) rotate about world Z at the waist by BEND deg.
// Right arm: hangs plumb in the world (the dumbbell hangs under gravity), written in chest coordinates by rotating the world-hanging
// arm by -bend about Z. Left arm: rigid with the trunk along its left side (a plumb left arm would cross into the trunk when bent).
// Right hand: v5.grip with a spec dumbbell as h-db-farmer-walk (handle front-back); the left hand is empty.
// Round 2: BEND sign flipped (round 1, BEND +20, bent toward the empty left hand: in this rig a + waist roll about world Z leans to
// the body left), left arm abduction 6 -> 10 deg so the arm on the top side stays off the hip.
// Round 3: round 2 hung the right forearm and the dumbbell 15 mm into the front of the right thigh at the pause (the shoulder moves
// out only ~0.1 m in a 20 deg bend) and read V5 elbow pinch 0.849: the right arm now opens a further ABD_B deg (world) with the bend
// so the dumbbell clears the outside of the thigh, and both elbows straighten 174 -> 176 deg.
// Round 4 (Hark, 2026-12-04, after render node 1 caught it): rounds 2-3 actually bent toward the EMPTY left hand; in this rig a
// + waist roll about world Z leans the trunk to the body RIGHT (dumbbell side). BEND back to +20; ABD_B 12 -> 0 (no longer needed:
// bending toward the dumbbell moves the right shoulder out, so the plumb arm clears the thigh by >=69 mm on its own).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, win, rotV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.10, FZ: 0.035, BEND: 20, ABD: 10, ABD_B: 0, ABD_L: 10, ELB: 176, DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const D2R = Math.PI / 180;
export const bendOf = t => { const x = ((t % REP) + REP) % REP; return x < 2.4 ? win(x, 0.5, 2.0) : 1 - win(x, 2.4, 4.3); };
const angOf = t => CAL.BEND * bendOf(t);
const foot = side => ({ mode: 'free', frame: 'world', ankle: r4([sg(side) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [],
  pole: r4([sg(side) * 0.12, CAL.PY - 0.05, 0.9]) });
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// arm in chest coordinates; plumb = the arm hangs straight down in the world (counter-rotated by the bend)
export function arm(s, t, plumb) {
  const g = sg(s), abd = s === 'left' ? CAL.ABD_L : CAL.ABD + CAL.ABD_B * bendOf(t), a0 = nrm([g * Math.sin(abd * D2R), -Math.cos(abd * D2R), 0]);
  const F0 = nrm(add(a0, [0, 0, Math.tan((180 - CAL.ELB) * D2R)]));
  const n00 = [-g, 0, 0], n0 = nrm(sub(n00, mul(F0, dot(n00, F0))));
  const k = plumb ? -angOf(t) : 0, R0 = v => rotV(v, [0, 0, 1], k);
  const a = R0(a0), F = R0(F0), n = R0(n0);
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(R0(nrm([g * 0.3, 0, -1])), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = (s, plumb) => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(s, t, plumb).W), finger: t => r4(arm(s, t, plumb).finger),
  normal: t => r4(arm(s, t, plumb).normal), poleUp: t => r4(arm(s, t, plumb).pole) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], t => +angOf(t).toFixed(3)]] },
  hands: { left: hand('left', false), right: hand('right', true) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { bend: t => bendOf(t) });
export const probe = { bendOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-db-side-bend', name: '单手哑铃站姿侧屈', nameEn: 'Standing One-Dumbbell Side Bend',
  sourceBatch: 'fitness-b9',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques'], side: 'left', pulseTrack: 'bend', pulseBase: 0.4 },
  camera: { dir: [-0.25, 0.12, 0.97], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.040, attach: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] }],
  keyFrames: [0, 2.2, 3.4],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
