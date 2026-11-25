// t-quadruped-wrist-shift 跪姿撑地三向移重（掌心） (quadruped palm weight shift: forward / left / right) · Flare 练前热身（开哥实战版）r1
// (2026-11-25, branch codex/flare-warmup-r1). Standard: tools/flare-warmup-r1/standards/t-quadruped-wrist-shift.md.
// 开哥定稿：跪姿四点支撑，双手掌心着地、手指朝前、手臂伸直。重心缓慢前倾压手腕再回正，前 5 次 → 左倾 5 次 → 右倾 5 次，共 2 组。
// 手掌不离地不动，只移重心。
// Quadruped of h-catcow-quad (hands under the shoulders, knees under the hips, toes tucked; head +X, face down, body right = +Z,
// body left = -Z). Hands are floor hands (palms flat, fingers +X) that never move; knees are held on their marks (two-bone knee point,
// 'mid' constraints); both arms are held straight (reach 178 deg). The shoulder centre is driven over the floor: forward past the
// wrists (wrist extension grows), then to the body's left, then to its right; the pelvis (px, py, pz), its pitch (h0) and the waist
// bend (c0) are solved so the knees stay put and the back stays flat. V5 fingers flat (v5r2 'flat' shape, as the r3 floor supports).
// Loop 12 s = one slow rep per direction (the App counts 5 per direction): each 4 s = 0.4 s neutral, 1.4 s shift, 0.6 s hold,
// 1.4 s back, 0.2 s neutral. Order: forward (0-4 s), left (4-8 s), right (8-12 s).
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 12;
const FWD = 0.085, LAT = 0.07;              // shoulder-centre travel over the floor at the hold (m)
const SH0 = [0.0, 0.0];                      // neutral shoulder centre (x, z) = over the wrists' midpoint
const KL = [-0.5101, 0.0415, -0.0857], KR = [-0.51, 0.0415, 0.0771];   // knee points (h-catcow-quad)
const rep = t0 => [[t0, 0], [t0 + 0.4, 0], [t0 + 1.8, 1], [t0 + 2.4, 1], [t0 + 3.8, 0]];
const fw = keys([...rep(0), [4, 0]], DUR), lf = keys([[0, 0], ...rep(4), [8, 0]], DUR), rt = keys([[0, 0], [8, 0], ...rep(8).slice(1)], DUR);
const shX = t => SH0[0] + FWD * fw(t);
const shZ = t => SH0[1] - LAT * lf(t) + LAT * rt(t);    // body left = -Z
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
}, { fwd: fw, left: lf, right: rt, shift: t => Math.max(fw(t), lf(t), rt(t)) });
const flat = () => SHAPES.flat;
export default {
  id: 't-quadruped-wrist-shift', name: '跪姿撑地三向移重（掌心）', nameEn: 'Quadruped Palm Weight Shift (Forward / Left / Right)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'shift', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 1, drift: 0, at: 2.1, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 540 },
  stillAt: 2.1,
  shadow: { joints: ['leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 2.1, 6.1, 10.1],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }], allowContact: ['thighL|shinL', 'thighR|shinR'],
    straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }] },
  flareWarmup: { version: 'r1', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
