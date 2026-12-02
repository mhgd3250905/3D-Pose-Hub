// t-standing-straddle-hands-floor 站姿分腿俯身双手撑地（被动开胯） (standing wide straddle fold, hands on the floor, passive hold)
// · Flare 练前热身第二版 r2 (2026-11-26, branch codex/flare-warmup-r2). Standard: tools/flare-warmup-r2/standards/t-standing-straddle-hands-floor.md.
// 开哥定稿：双脚大幅分开站立，俯身让双手撑地，靠重力下压被动开胯，静态保持 2 分钟；徒手、瑜伽垫、热身用。
// NOT n-wide-fold (hands on a chair seat, 1 rep / 8 s): no chair, both palms on the mat, a hold.
// Frame of n-wide-fold: facing +Z, head +Y, body left = +X. Feet very wide (ankles +-FX, toes forward), knees straight (reach 177 deg),
// both palms flat on the mat (fingers +Z) under the shoulders, arms long (reach 174 deg). Solver: pelvis height (py) and hip fold (h0)
// so the straight legs reach the planted feet and the arms reach the planted palms; waist bend (c0) and the pelvis set-back (pz) are
// prescribed. Loop 8 s = one slow breath of the hold: on the exhale the waist lets go a little (+3 deg) and the solver lowers the hips
// a touch (gravity), on the inhale back; hands and feet never move.
import { build, keys, sg } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 8;
const FX = 0.62, HX = 0.21, HZ = 0.38, PZ = -0.05;
const br = keys([[0, 0], [0.6, 0], [3.8, 1], [4.6, 1], [7.6, 0]], DUR);   // 0 = inhale (long), 1 = exhale (sink)
const floorHand = s => ({ mode: 'floor', at: [sg(s) * HX, HZ], finger: [0, 1], poleUp: [sg(s) * 0.24, 0.95, 0.18] });
const P = build(DUR, {
  pelvis: [0, 0.62, PZ],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 80]] },
  chest: { waist: [[[1, 0, 0], t => 16 + 3 * br(t)]] },
  hands: { left: floorHand('left'), right: floorHand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 0, pitch: 0, poleLow: [0.25, 0.5, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: 0, pitch: 0, poleLow: [-0.25, 0.5, 1] },
  },
  constraints: [
    { type: 'reach', limb: 'leftLeg', angle: 177, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 177, weight: 10 },
    { type: 'reach', limb: 'leftArm', angle: 174, weight: 10 }, { type: 'reach', limb: 'rightArm', angle: 174, weight: 10 },
  ],
  solve: { vars: ['py', 'h0'], reg: { py: 0.01, h0: 0.01 }, iters: 60 },
}, { breath: br });
const flat = () => SHAPES.flat;
export default {
  id: 't-standing-straddle-hands-floor', name: '站姿分腿俯身双手撑地', nameEn: 'Standing Wide Straddle Fold, Hands on the Floor (Passive Hold)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['adductors', 'hamstrings'], side: 'both', pulseTrack: 'breath', pulseBase: 0.4 },
  camera: { dir: [0.55, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 4.2, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 760, cx: 512, cy: 540 },
  stillAt: 4.2,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0, 0, 0.15], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.3, 4.2],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }], allowContact: [] },
  flareWarmup: { version: 'r2', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
