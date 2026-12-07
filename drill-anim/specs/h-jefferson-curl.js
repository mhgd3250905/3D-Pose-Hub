// h-jefferson-curl 杰斐逊卷体 (Dumbbell Jefferson Curl on a low step) · fitness-b3 (2026-12-04, sandbox draft).
// Stand tall on a low step (toes at its front edge), feet hip-width, KNEES LOCKED STRAIGHT the whole time, a light dumbbell in each
// hand (overhand, palms back), arms hanging long. Roll down one segment at a time: the upper back curls first (head stays in line
// with the upper back, chin toward the chest), then the lower back, and only then the hips fold back; the dumbbells sink past the
// toes until they hang below the top of the step. Pause, then roll up in reverse: hips first, then the lower back, the upper back
// and the head stack last. Arms always hang vertically (straight elbows). Differs from h-good-morning (flat back, hip hinge only)
// and h-close-stance-forward-fold-native (soft knees, floor level, no load, simultaneous fold).
// Facing +Z, head +Y, body left = +X. Spine flexion = chest waist (world X axis), hip fold = hips rot; hands in the chest frame
// hang along world -Y (chest-frame flexion = total trunk angle). Solver: pelvis height py with both knees straight.
// Loop 10 s, tempo 4-1-4: 0.5 s stand, 4 s down (spine leads), 1 s hold, 4 s up (hips lead), 0.5 s stand.
import { build, keys, armDir, sg, r4, REST } from '../lib/home-anim.mjs';
const DUR = 10, H = 0.12, FX = 0.065, FZ = 0.0, AR = 0.4875;
export const STEP = { H, x: 0.27, z: 0.29, cz: 0.04 };
const sp = keys([[0, 0], [0.5, 0], [3.3, 1], [5.5, 1], [7.7, 0.85], [9.5, 0]], DUR);   // spine curl (upper back first)
const hp = keys([[0, 0], [1.6, 0], [4.5, 1], [5.5, 1], [7.9, 0.12], [9.3, 0]], DUR);     // hip fold (lags on the way down, leads up)
const SP = 75, HP = 95;
const waist = t => SP * sp(t), hip = t => HP * hp(t), tot = t => waist(t) + hip(t);
const rx = (v, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0,
  wrist: t => { const S = REST.shoulder(s), d = armDir(s, tot(t), 6); return r4([S[0] + d[0] * AR, S[1] + d[1] * AR, S[2] + d[2] * AR]); },
  finger: t => r4(armDir(s, tot(t), 6)), normal: t => r4(rx([0, 0, -1], -tot(t))),
  poleUp: t => r4(rx([sg(s) * 0.45, -0.2, -0.6], -tot(t))) });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.06 * hp(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hip]] },
  chest: { waist: [[[1, 0, 0], waist]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', floor: H, at: [FX, FZ], heading: 4, pitch: 0, pole: [0.12, 0.5, 0.9] },
    right: { mode: 'floor', floor: H, at: [-FX, FZ], heading: -4, pitch: 0, pole: [-0.12, 0.5, 0.9] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 179, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 179, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { curl: t => Math.max(sp(t), hp(t)) });
export default {
  id: 'h-jefferson-curl', name: '杰斐逊卷体', nameEn: 'Dumbbell Jefferson Curl',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'lower-back', 'calves'], side: 'both', pulseTrack: 'curl', pulseBase: 0.3 },
  camera: { dir: [0.95, 0.18, 0.5], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee'], pad: 0.14, k: 1, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 5.0,
  props: [
    { type: 'mat', at: [0, H, STEP.cz], size: [STEP.x, STEP.z, H], colour: '#6f7f99', edgeColour: '#5a6880', required: true },
    { type: 'dumbbell', attach: 'leftHand' }, { type: 'dumbbell', attach: 'rightHand' },
  ],
  keyFrames: [0.3, 2.5, 5.0, 7.5],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [{ j: 'knee.left', min: 175 }, { j: 'knee.right', min: 175 }], allowContact: [] },
};
