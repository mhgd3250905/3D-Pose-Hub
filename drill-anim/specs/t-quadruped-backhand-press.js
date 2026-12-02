// t-quadruped-backhand-press 跪姿手背撑地挤压（单向） (quadruped back-of-hand press) · Flare 练前热身（开哥实战版）r1 (2026-11-25,
// branch codex/flare-warmup-r1). Standard: tools/flare-warmup-r1/standards/t-quadruped-backhand-press.md.
// 开哥定稿：跪姿，双手手背着地（屈腕位）、手指朝向膝盖方向。手腕几乎不动，轻轻向地面方向施压后放松算 1 次，共 10 次。不做前后左右移重。
// Quadruped of t-quadruped-wrist-shift (h-catcow-quad set-up; head +X, face down, body left = -Z), but the backs of the hands are on
// the mat: free world hands with the fingers pointing back toward the knees (-X) and the palms facing up, the wrists flexed (forearm
// near vertical, back of the hand flat on the mat, wrist joint just above it). Arms straight (reach 178), knees on their marks.
// One press = push the backs of the hands down into the mat without shifting the weight (开哥: 不做前后左右移重): the shoulder blades
// push the floor away (protraction 16 mm, real scapula translation drawn by V5 v5.scapulaShift as in t-kneeling-scap-pushup), so the
// chest rises ~1.5 cm over the same spot with the arms straight; then it settles back. Hands, wrists, knees and feet never move. Loop 8 s = 2 presses of 4 s: 0.6 s neutral, 1.2 s press,
// 0.8 s hold, 1.2 s release, 0.2 s.
import { build, keys } from '../lib/home-anim.mjs';
const DUR = 8;
const KL = [-0.5101, 0.0415, -0.0857], KR = [-0.51, 0.0415, 0.0771];   // knee points (h-catcow-quad, +3 mm: skin on the mat)
const HZ = 0.17;                             // hands a little narrower than the palm quadruped (wrist pivots)
const WX = 0.0, WY = 0.0215;                 // wrist pivot over the floor (back of the hand flat on the mat below it)
const PRESS = 0.016;                         // scapular push at the hold (shoulders.shift along the chest front axis, m; V5 v5.scapulaShift)
const UAT = 0, ET = 0;                       // upper-arm / forearm roll trims (deg), tuned on V5 in the sandbox
const pr = keys([[0, 0], [0.6, 0], [1.8, 1], [2.6, 1], [3.8, 0], [4.6, 0], [5.8, 1], [6.6, 1], [7.8, 0]], DUR);
const hand = s => { const sg = s === 'left' ? -1 : 1;     // body left = -Z
  return { mode: 'free', frame: 'world', wrist: [WX, WY, sg * HZ], finger: [-1, 0, 0], normal: [0, 1, 0], relax: 0,
    poleUp: [sg * 0.5, 0.9, -0.3], upperArmTwist: UAT, elbowTwist: ET }; };
const P = build(DUR, {
  pelvis: [-0.4559, 0.3975, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 12.778], [[1, 0, 0], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  shoulders: { shift: [0, 0, t => PRESS * pr(t)] },
  hands: { right: hand('right'), left: hand('left') },
  feet: {
    left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0407, -0.0857] },
    right: { mode: 'floor', at: [-0.868, 0.0771], heading: 90, pitch: 62, pole: [-0.515, 0.0407, 0.0771] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: KL, weight: 4 },
    { type: 'mid', limb: 'rightLeg', at: KR, weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: 178, weight: 20 }, { type: 'reach', limb: 'leftArm', angle: 178, weight: 20 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: WX + 0.01, weight: 3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 0, 1], value: 0, weight: 3 },
  ],
  solve: { vars: ['px', 'py', 'pz', 'h0', 'h1', 'c0'], reg: { px: 0.01, py: 0.01, pz: 0.01, h0: 0.02, h1: 0.05, c0: 0.2 }, iters: 60 },
}, { press: pr });
export default {
  id: 't-quadruped-backhand-press', name: '跪姿手背撑地挤压', nameEn: 'Quadruped Back-of-Hand Press',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v5: { scapulaShift: true },
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'press', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 540 },
  stillAt: 2.2,
  shadow: { joints: ['leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.3, 2.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'], straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }] },
  flareWarmup: { version: 'r1', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
