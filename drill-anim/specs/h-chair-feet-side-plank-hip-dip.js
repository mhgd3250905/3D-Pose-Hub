// h-chair-feet-side-plank-hip-dip 双脚搭椅侧桥上顶 (feet-on-chair forearm side plank, hip dips) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云上摆尾 / 云上侧腰 (candidates-yao-w1 #1).
// Lying on the LEFT side, propped on the left forearm (elbow under the shoulder, forearm flat on the mat pointing forward), legs straight
// and stacked with the outer edge of the bottom foot on a chair seat. From the straight line (head, hips and feet in one line) the hips
// slowly sink toward the mat (2.2 s, lowering under control), pause, then drive back up to the line (1.2 s). Top hand on the top hip.
// Frame of h-side-plank-crunch / t-forearm-side-plank: body up (cranial) -> +X tilted by the hip roll about +Z, front -> +Z (camera
// side), body left -> down. Solver px / py / h0: the left elbow height on the mat (mid, y only; the wrist is fixed on the mat) and the
// bottom ankle fixed on the seat (height and length-wise), so the feet never slide. The dip turns both legs about their own hip joints
// in the frontal plane (LEG deg) and side-bends the waist upward (SB deg); the feet keep their orientation (outer edge flat on the seat).
// Loop 5 s = 1 rep: top 0.4, sink 2.2, bottom 0.4, up 1.2, top 0.8.
import { build, keys } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
import { rotAbout, r4 } from './_home-armfix-r1.mjs';
const DUR = 5;
export const CAL = { H: 0.42, TH0: 0, EY: 0.048, WY: 0.031, EZ: -0.014, FAL: 0.228, AX: 0.045, AY: 0.0915, ANK_Y: 0.485, ANK_X: -1.35, LEG: -22, SB: 18, FOOT: -9 };
const d = keys([[0, 0], [0.4, 0], [2.6, 1], [3.0, 1], [4.2, 0]], DUR);
const HIP = s => [s === 'left' ? 0.081543 : -0.081543, 0.915935, 0.003697];
const ankR = (s, t) => r4(rotAbout([s === 'left' ? CAL.AX : -CAL.AX, CAL.AY, 0.0057], HIP(s), [0, 0, 1], CAL.LEG * d(t)));
const foot = s => ({ mode: 'free', frame: 'hips', ankle: t => ankR(s, t), poleLow: [s === 'left' ? 0.07 : -0.07, 0.5, 0.4],
  rot: [[[0, 0, 1], t => +(CAL.FOOT * d(t)).toFixed(4)]] });   // feet turn a little (FOOT deg) so the outer edge stays flat on the seat
const P = build(DUR, {
  pelvis: [-0.52, 0.40, 0],
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TH0]] },
  chest: { waist: [[[0, 0, 1], t => +(CAL.SB * d(t)).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0, CAL.WY, CAL.EZ + CAL.FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0, -0.6, -0.4] },
    right: { mode: 'free', frame: 'hips', palmAt: [-0.178, 0.985, 0.02], finger: [0, -0.35, 0.94], normal: [1, 0, 0], poleLow: [-0.6, 1.15, -0.35] },
  },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'mid', limb: 'leftArm', at: [0, CAL.EY, CAL.EZ], axes: [0, 1, 0], weight: 1 },
    { type: 'point', frame: 'hips', at: t => ankR('left', t), axis: [0, 1, 0], value: CAL.ANK_Y, weight: 1 },
    { type: 'point', frame: 'hips', at: t => ankR('left', t), axis: [1, 0, 0], value: CAL.ANK_X, weight: 1 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.01, py: 0.01, h0: 0.001 }, iters: 120 },
}, { dip: d });
export default {
  id: 'h-chair-feet-side-plank-hip-dip', name: '双脚搭椅侧桥上顶', nameEn: 'Feet-on-Chair Side Plank Hip Dip',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  highlight: { groups: ['obliques', 'abs'], side: 'left', pulseTrack: 'dip', pulseBase: 0.35 },
  camera: { dir: [0.18, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 0.2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 700, cx: 512, cy: 540 },
  stillAt: 0.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    { type: 'mat', at: [-0.25, 0, 0.05], size: [1.0, 0.61, 0.006] },
    { type: 'chair', at: [CAL.ANK_X - 0.13, 0, 0.05], yaw: 90, height: CAL.H, width: 0.44, depth: 0.42 },
  ],
  keyFrames: [0.2, 1.5, 2.8, 3.6],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'leftAnkle' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
