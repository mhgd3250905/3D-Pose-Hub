// h-db-pullover-crunch 仰卧哑铃上拉接卷腹 (Dumbbell Pullover to Crunch) · fitness-r14 batch 14 (qua, 2026-12-06, branch qua/fitness-r14-l2).
// Supine on the mat, knees bent, feet flat; both hands cup the top plate of ONE dumbbell (hand shape + dumbbell attach copied from
// h-db-floor-pullover, antigravity/fitness-b4), arms straight overhead with the dumbbell held just above the floor beyond the head.
// (1) arms stay straight and pull the dumbbell in an arc to straight above the chest, (2) the upper back curls up (shoulder blades
// off the mat, low back stays down) while the dumbbell travels on toward the knees, (3) 1 s pause, (4) curl back down, (5) the
// dumbbell retraces the arc back overhead. The head turns only with the chest (no chin tuck: no head flexion).
// Frame (as h-crunch / h-db-floor-pullover): head -X, face up +Y, body left -Z. Arms in the chest frame (+X left, +Y toward the head,
// +Z front): phi = arm flexion (0 = along the body toward the feet, 90 = straight up off the chest, 180 = overhead along the body),
// the straight arm (elbow ELB) runs from the shoulder to the wrist at x = +-WX (hands together on the dumbbell). Hand finger / palm
// vectors are h-db-floor-pullover's (mapped into the chest frame) so its dumbbell attach offset still sits between the cupped hands.
// One rep REP s (tempo in CAL.T), 2 reps; last frame = first frame. No solver.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r3.mjs';
import { REST, UA, FA, add, sub, mul, nrm, len, midJoint, reach, ez } from './_fb4a-body.mjs';

const D = Math.PI / 180;
export const CAL = {
  REP: 5.5, PHI_OVER: 164, PHI_UP: 92, PHI_CURL: 66, CURL0: 2, CURL1: 30, LIFT: 0.022, ELB: 176, WX: 0.085,
  // per-rep keys (s): still overhead, pull arc, curl, pause, uncurl, arc back, still
  T: [0.25, 1.45, 2.25, 3.25, 4.05, 5.25],
};
const DUR = 2 * CAL.REP;
const r4 = a => a.map(v => +v.toFixed(5));
const ARM = reach(UA, FA, CAL.ELB);
const ph = t => { const u = ((t % CAL.REP) + CAL.REP) % CAL.REP, [a, b, c, d, e, f] = CAL.T;
  // arc: 0 = overhead, 1 = above the chest; curl: 0 = flat, 1 = curled
  const arc = u < a ? 0 : u < b ? ez((u - a) / (b - a)) : u < e ? 1 : u < f ? 1 - ez((u - e) / (f - e)) : 0;
  const curl = u < b ? 0 : u < c ? ez((u - b) / (c - b)) : u < d ? 1 : u < e ? 1 - ez((u - d) / (e - d)) : 0;
  return { arc, curl }; };
export const phiOf = t => { const { arc, curl } = ph(t); return CAL.PHI_OVER + (CAL.PHI_UP - CAL.PHI_OVER) * arc + (CAL.PHI_CURL - CAL.PHI_UP) * curl; };
const curlOf = t => CAL.CURL0 + (CAL.CURL1 - CAL.CURL0) * ph(t).curl;

export function arm(s, t) {
  const sg = s === 'left' ? 1 : -1, S = REST.shoulder(s), p = phiOf(t) * D;
  // straight arm from S to the wrist at x = sg*WX in the sagittal direction p
  const dx = sg * CAL.WX - S[0], h = Math.sqrt(ARM * ARM - dx * dx);
  const W = [sg * CAL.WX, S[1] - Math.cos(p) * h, S[2] + Math.sin(p) * h];
  const q = p - 1.3, pole = add(mul(add(S, W), 0.5), [sg * 0.08, -0.3 * Math.cos(q), 0.3 * Math.sin(q)]);
  const E = midJoint(S, W, UA, FA, pole);
  const mid = mul(add(S, W), 0.5), poleUp = add(E, mul(sub(E, mid), 2));
  const F = nrm(sub(W, E)), g = Math.atan2(F[2], -F[1]) - 0.15;         // forearm sagittal angle, as h-db-floor-pullover fPhi - 0.15
  const finger = nrm([sg * 0.15, -Math.cos(g), Math.sin(g)]);
  const normal = nrm([-sg * 0.57, 0.82 * Math.cos(g), -0.82 * Math.sin(g)]);
  const elbow = 180 - Math.acos(Math.max(-1, Math.min(1, (sub(E, S).reduce((a, x, i) => a + x * F[i], 0)) / len(sub(E, S))))) / D;
  return { S, E, W, F, finger, normal, poleUp, elbow };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0,
  wrist: t => r4(arm(s, t).W), finger: t => r4(arm(s, t).finger), normal: t => r4(arm(s, t).normal), poleUp: t => r4(arm(s, t).poleUp) });

const P = build(DUR, {
  // the low-back skin follows the curling spine down into the mat (~21 mm at CURL1): the pelvis rises LIFT with the curl
  pelvis: t => [0, +(0.115 + CAL.LIFT * ph(t).curl).toFixed(5), 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -3]] },
  chest: { waist: [[[0, 0, 1], t => +(-curlOf(t)).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.49, -0.105], heading: 90, pitch: 0, poleLow: [0.08, 0.60, 0.80] },
    right: { mode: 'floor', at: [0.49, 0.105], heading: 90, pitch: 0, poleLow: [-0.08, 0.60, 0.80] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { pull: t => ph(t).arc, crunch: t => ph(t).curl });

// h-db-floor-pullover's softly cupped fingers cradling the dumbbell plate
const cuppedHand = perFrame(DUR, () => mix({ relax: 0.6, rest: 0.4 }));
export const probe = { CAL, ARM, phiOf, arm };

export default {
  id: 'h-db-pullover-crunch', name: '仰卧哑铃上拉接卷腹', nameEn: 'Dumbbell Pullover to Crunch',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: cuppedHand, right: cuppedHand } },
  highlight: { groups: ['abs', 'latissimus'], side: 'both', pulseTrack: 'crunch', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.35, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 2.7, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 700, cx: 512, cy: 540 },
  stillAt: 2.7,
  props: [
    { type: 'mat', at: [-0.05, 0, 0], size: [2.05, 0.9, 0.006] },
    // one dumbbell on the midline, axis along the arms, top plate resting on both cupped palms, the other end hanging between the forearms
    // (attach offset / rot calibrated from the hub rightHand bone frame: rigid relative to both hands on every frame)
    { type: 'dumbbell', length: 0.22, plate: 0.075, attach: 'rightHand', offset: [0.0159, -0.0832, -0.0154], rot: [[[0, -0.9454, -0.3259], 162.59]] },
  ],
  keyFrames: [0, 1.45, 2.7, 4.65],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
