// h-db-lying-triceps-extension 仰卧哑铃臂屈伸（颅前式）(Dumbbell Lying Triceps Extension) · fitness-b8 (2026-12-04, sandbox draft).
// Built on the h-db-floor-press body (supine on the mat, knees bent, feet flat, chest-frame planar arms, hub grasp fists).
// A dumbbell in each hand, both arms straight up over the shoulders (upper arms vertical), palms facing each other (neutral grip,
// handles along the body axis). The upper arms stay vertical and still; only the elbows bend, lowering the dumbbells beside the
// forehead (V5 elbow ~71 deg, the bells clear the head), pause 0.5 s, then extend back to truly straight elbows and pause at the top.
// The thumb direction turns with the forearm in the arm's sagittal plane, so the palm normal (medial) and the wrist stay neutral.
// Head and neck neutral, resting on the mat. 2 reps / 8 s per rep: 0.5 s top, 1.5 s down, 0.5 s pause, 1.3 s up, 0.2 s top.
// Head points -X, face up (+Y), body left = -Z (frame of h-crunch). No solver. Chest-frame rest coords: +Z up, +Y toward the head.
import { build, keys, sg, r4, REST } from '../lib/home-anim.mjs';
import { UA, FA, DEG } from '../lib/ss-geo.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const FIST = 0.099;
const dbGrip = (side, E, f, a) => { f = nrm(f); a = nrm(sub(a, mul(f, dot(a, f)))); return gripPose(side, add(E, mul(f, FA + FIST)), a, mul(cross(f, a), -sg(side))); };
const DB = side => { const A = gripAttach(side); return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot }; };
const DUR = 8, BEND = 113;   // forearm swing from vertical; V5 elbow at the bottom ~71 deg
const p = keys([[0, 1], [0.5, 1], [2.0, 0], [2.5, 0], [3.8, 1], [4.5, 1], [6.0, 0], [6.5, 0], [7.8, 1]], DUR);   // 1 = arms straight up
// the supine chest frame is pitched ~6.5 deg (its +Z leans toward the feet in the world): tilt the arm plane back so the upper arm is world-vertical
const TILT = 6.5 * DEG, UP = [0, Math.sin(TILT), Math.cos(TILT)], HEAD = [0, Math.cos(TILT), -Math.sin(TILT)];
const arm = (side, t) => { const S = REST.shoulder(side), b = BEND * (1 - p(t)) * DEG;
  const f = add(mul(UP, Math.cos(b)), mul(HEAD, Math.sin(b))), a = add(mul(UP, -Math.sin(b)), mul(HEAD, Math.cos(b)));
  return { S, E: add(S, mul(UP, UA)), f, a }; };
const hand = side => {
  const g = t => { const A = arm(side, t); return dbGrip(side, A.E, A.f, A.a); };
  // elbow pole: from the elbow toward the feet, in the arm's own plane (no flare), valid with the arm straight
  const pole = t => { const A = arm(side, t); return r4(add(A.E, mul(HEAD, -0.3))); };
  return { mode: 'free', frame: 'chest', relax: 0, wrist: t => g(t).wrist, finger: t => g(t).finger, normal: t => g(t).normal, poleUp: pole };
};
const P = build(DUR, {
  pelvis: [0.0, 0.12, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -4]] },
  chest: { waist: [[[0, 0, 1], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.50, -0.105], heading: 90, pitch: 0, poleLow: [0.08, 0.6, 0.8] },
    right: { mode: 'floor', at: [0.50, 0.105], heading: 90, pitch: 0, poleLow: [-0.08, 0.6, 0.8] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { ext: p, bend: t => 1 - p(t) });
export default {
  id: 'h-db-lying-triceps-extension', name: '仰卧哑铃臂屈伸（颅前式）', nameEn: 'Dumbbell Lying Triceps Extension',
  modelProfile: 'training-human-v2', fps: 30, alignClavicles: false,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['triceps'], side: 'both', pulseTrack: 'bend', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.45, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 680, cx: 512, cy: 575 },
  stillAt: 0.2,
  props: [
    { type: 'mat', at: [0.05, 0, 0], size: [1.83, 0.9, 0.006] },
    { type: 'gripHand', side: 'right' }, { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0.2, 1.3, 2.2, 3.3],
  v5: { hubGraspHands: ['left', 'right'] },
  qa: {
    pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [],
    allowContact: ['thighL|thighR'],
  },
};
