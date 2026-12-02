// t-quadruped-wrist-circle 跪姿撑地上身绕圈（掌心） (quadruped palm circles: the upper body draws a horizontal circle over fixed hands)
// · Flare 练前热身（开哥实战版）r1 (2026-11-25, branch codex/flare-warmup-r1). Standard: tools/flare-warmup-r1/standards/t-quadruped-wrist-circle.md.
// 开哥定稿：同起始姿势（跪姿四点支撑，双手掌心着地、手指朝前、手臂伸直），双手固定，上半身带重心画水平圆：一个方向 5 圈再反方向 5 圈。
// 幅度由小到大，手腕持续承重。
// Same quadruped, hands, knees and solver as t-quadruped-wrist-shift (h-catcow-quad set-up; head +X, face down, body left = -Z): the
// shoulder centre runs a horizontal circle over the wrists' midpoint (forward = wrist extension, back = hips toward the heels, sides
// = over one hand), arms straight, knees and hands fixed. The radius grows from 0 (centre) over the first circle to the full size on
// the second; the direction then reverses at the front point and the last circle spirals back to the centre (loop seam). Loop 16 s = 2 circles each way, 4 s per circle (the App counts 5 per direction).
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 16;
const RX = 0.075, RZ = 0.065;               // full circle half-axes: forward/back (x) and sideways (z), m
const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// first 8 s: two turns toward the body left first (counter-clockwise seen from above), the radius growing from 0 over the first turn
// to full on the second; next 8 s: the same two turns back the other way at full radius, shrinking to 0 over the last turn. The angle
// eases in and out (smoothstep: zero speed at the start, at the reversal and at the end; peak speed 1.5x the 4 s/turn average).
const turn = t => t < 8 ? 4 * Math.PI * ss(t / 8) : 4 * Math.PI * (1 - ss((t - 8) / 8));
const rad = t => ss(turn(t) / (2 * Math.PI));   // grows over the first turn, shrinks over the last (turn runs back down)
const KL = [-0.5101, 0.0415, -0.0857], KR = [-0.51, 0.0415, 0.0771];   // knee points (h-catcow-quad, +3 mm: skin on the mat)
const circ = t => { const th = turn(t), r = rad(t); return [RX * r * Math.cos(th), -RZ * r * Math.sin(th)]; };   // th > 0: forward -> body left (-Z)
const shX = t => circ(t)[0];
const shZ = t => circ(t)[1];
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const P = build(DUR, {
  pelvis: [-0.4559, 0.3975, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 12.778], [[1, 0, 0], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(0.19), left: floorHand(-0.19) },
  feet: {
    left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0407, -0.0857] },
    right: { mode: 'floor', at: [-0.868, 0.0771], heading: 90, pitch: 62, pole: [-0.515, 0.0407, 0.0771] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: KL, weight: 4 },
    { type: 'mid', limb: 'rightLeg', at: KR, weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: 178, weight: 20 }, { type: 'reach', limb: 'leftArm', angle: 178, weight: 20 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: shX, weight: 3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 0, 1], value: shZ, weight: 3 },
  ],
  solve: { vars: ['px', 'py', 'pz', 'h0', 'h1', 'c0'], reg: { px: 0.01, py: 0.01, pz: 0.01, h0: 0.02, h1: 0.05, c0: 0.2 }, iters: 60 },
}, { radius: rad });
const flat = () => SHAPES.flat;
export default {
  id: 't-quadruped-wrist-circle', name: '跪姿撑地上身绕圈（掌心）', nameEn: 'Quadruped Palm Circles',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'radius', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 1, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 540 },
  stillAt: 5.0,
  shadow: { joints: ['leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 4.0, 5.0, 6.0, 7.0],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }], allowContact: ['thighL|shinL', 'thighR|shinR'],
    straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }] },
  flareWarmup: { version: 'r1', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
