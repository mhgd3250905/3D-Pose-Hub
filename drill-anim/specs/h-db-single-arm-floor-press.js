// h-db-single-arm-floor-press 单臂哑铃地板卧推 (single-arm dumbbell floor press) · fitness-b12 (Hark, 2026-12-04, branch
// qua/fitness-b12-hark). Lying on the back on a mat, knees bent, feet flat. One dumbbell in the right hand, the free left arm
// resting on the mat beside the body. Lower the dumbbell until the back of the upper arm touches the mat (elbow ~90 deg, forearm
// vertical), pause lightly, press up to a straight arm over the shoulder. This loop shows the right side; the left side is the
// mirror (see the README).
// 8 s loop = 2 reps of 4 s (timing of h-db-floor-press): top 0-0.3, down 0.3-2.1, pause 2.1-2.5, up 2.5-3.8, top 3.8-4.0.
// Body, feet, mat and the 45-deg arm plane: h-db-floor-press (head -X, face up +Y, body left = -Z; chest/rest coords +Z = up from
// the floor, -Y = toward the feet). Press arm: elbow on the plane d(b) = cos b * d0 + sin b * up, b = B0 (upper arm on the mat)
// -> B1 = 90 (vertical); forearm at b + e, e = E0 (vertical at the bottom) -> E1 (straight at the top); two-bone to that wrist.
// Round 2: round 1 (B0 -16, palm straight to the midline) read V5 pinch 0.800 on the pressing elbow (push class 0.813) and the
// upper arm stayed 29 mm above the mat: B0 -24 (upper arm down on the mat), palm turned half toward the feet (PALM_IN).
// Grip as the b11 dumbbells (native hand, v5.grip, dbProp), palm toward the midline. Free arm: straight on the mat, palm down.
import { build } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { armOf, GRIP, dbProp } from './_fb11h-raise.mjs';
import { armTo, REST, UA, FA, sg, r4, add, mul, nrm, D2R } from './_fb12h.mjs';

const DUR = 8, REP = 4;
export const CAL = { B0: -24, B1: 90, E0: 106, E1: 4, FREE: [0.42, -0.88, -0.15], FREE_ELB: 4, PALM_IN: 0.5 };
export const pOf = t => { const x = ((t % REP) + REP) % REP; return x < 2.3 ? 1 - win(x, 0.3, 2.1) : win(x, 2.5, 3.8); };   // 1 = arm up
const PS = 'right';
export function pressArm(q, s = PS) {
  const S = REST.shoulder(s), g = sg(s), d0 = [g * Math.SQRT1_2, -Math.SQRT1_2, 0], up = [0, 0, 1];
  const dirAt = a => add(mul(d0, Math.cos(a * D2R)), mul(up, Math.sin(a * D2R)));
  const b = CAL.B0 + (CAL.B1 - CAL.B0) * q, e = CAL.E0 + (CAL.E1 - CAL.E0) * q;
  const E = add(S, mul(dirAt(b), UA)), W = add(E, mul(dirAt(b + e), FA));
  const pole = add(E, mul(nrm(add(d0, [0, 0, -0.3])), 0.3));
  return armTo(s, W, pole, nrm([-g * CAL.PALM_IN, -1, 0]));
}
export const freeArm = s => armOf(s, [sg(s) * CAL.FREE[0], CAL.FREE[1], CAL.FREE[2]], [0, 0, 1], [0, 0, -1], CAL.FREE_ELB);
const pressHand = { mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(pressArm(pOf(t)).W), finger: t => r4(pressArm(pOf(t)).finger),
  normal: t => r4(pressArm(pOf(t)).normal), poleUp: t => r4(pressArm(pOf(t)).pole) };
const F = freeArm('left');
const freeHand = { mode: 'free', frame: 'chest', relax: 0, wrist: r4(F.W), finger: r4(F.finger), normal: r4(F.normal), poleUp: r4(F.pole) };
const P = build(DUR, {
  pelvis: [0.0, 0.12, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -4]] },
  chest: { waist: [[[0, 0, 1], -2]] },
  hands: { left: freeHand, right: pressHand },
  feet: {
    left: { mode: 'floor', at: [0.50, -0.105], heading: 90, pitch: 0, poleLow: [0.08, 0.6, 0.8] },
    right: { mode: 'floor', at: [0.50, 0.105], heading: 90, pitch: 0, poleLow: [-0.08, 0.6, 0.8] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { press: pOf });
export const probe = { pOf, pressArm, freeArm };
export default {
  id: 'h-db-single-arm-floor-press', name: '单臂哑铃地板卧推', nameEn: 'Single-Arm Dumbbell Floor Press',
  sourceBatch: 'fitness-b12',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'triceps'], side: 'right', pulseTrack: 'press', pulseBase: 0.3 },
  camera: { dir: [0.9, 0.6, 0.45], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 2.3, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 680, cx: 512, cy: 575 },
  stillAt: 2.3,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right')],
  keyFrames: [0.2, 2.3, 3.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: ['thighL|thighR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
