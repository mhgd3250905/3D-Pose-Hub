// sit-slouch-B 久坐塌腰·侧面近景（EP.948 @hook2 · 新动作草稿）· 坐姿取自 o-seated-glute-squeeze（同椅、同手位、同脚位），
// 与 @hook 的 sit-slouch（sibling 单）同一动作，只换躯干时间线与机位：本 spec 只保留「塌腰」5.5 s（坐定已在 A 段）。
// World up +Y, front +Z, body left +X. 0 → 5.5 s 慢慢塌腰：骨盆后倾 10°、腰屈 35°（躯干前塌 25°）、骨盆后移 3 cm；头颈随胸椎走。
// 双手始终放大腿（坐定手位→塌腰时顺大腿滑向膝盖），椅子不动。不是循环：结尾停在塌腰姿势。
// 机位：右侧正侧面近景，不翻转，人朝画面右；镜头只框髋和腰（fit 骨盆/髋/腰）。
import { build } from '../../../drill-anim/lib/home-anim.mjs';

const DURATION = 5.5;
const SETTLE = 0;
// 0 → 1：塌腰段余弦缓入缓出到 1，结尾不回卷
const slouchAt = t => { const u = Math.min(1, Math.max(0, (t - SETTLE) / (DURATION - SETTLE))); return (1 - Math.cos(Math.PI * u)) / 2; };
const pitchAxis = [1, 0, 0];

function thighHand(side, sign) {
  const s = slouchAt;
  return {
    mode: 'free', frame: 'world',
    palmAt: [sign * 0.14, 0.615, t => 0.24 + 0.07 * s(t)],
    finger: [sign * 0.06, t => -0.25 - 0.15 * s(t), t => 0.96 - 0.05 * s(t)], normal: [0, -1, 0],
    pole: [sign * 0.65, t => 0.85 - 0.80 * s(t), t => 0.15 - 0.98 * s(t)],
    elbowTwist: sign * 55, relax: 1,
    touch: { solve: 'bisect', clear: 0.006, toward: `${side}Knee` },
  };
}

function plantedFoot(sign) {
  return {
    mode: 'floor', at: [sign * 0.15, 0.40], heading: sign * 4, pitch: 0,
    pole: [sign * 0.22, 1.2, 0.95],
  };
}

const motion = build(DURATION, {
  pelvis: [0, t => 0.588 - 0.004 * slouchAt(t), t => 0.02 - 0.03 * slouchAt(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, t => -10 * slouchAt(t)]] },
  chest: { waist: [[pitchAxis, t => 35 * slouchAt(t)]] },
  hands: { left: thighHand('left', 1), right: thighHand('right', -1) },
  feet: { left: plantedFoot(1), right: plantedFoot(-1) },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { slouch: slouchAt });

export default {
  id: 'sit-slouch-b',
  name: '久坐塌腰·侧面近景',
  nameEn: 'Seated Slouch (side close-up)',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  timeline: { duration: DURATION, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'both' },
  v5: { groundShadow: false },
  camera: {
    // 右侧正侧面近景：从人的右侧看，人朝画面右；镜头只框髋和腰
    dir: [-1, 0.06, 0.10],
    fit: ['pelvis', 'waist', 'leftHip', 'rightHip'],
    pad: 0.08, k: 1.0, drift: 0, at: 2.8, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 720, height: 720, cx: 512, cy: 540 },
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.45, width: 0.44, depth: 0.42 }],
  stillAt: 2.8,
  keyFrames: [0, 1.1, 2.75, 4.4, 5.4667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['pelvis|chair-seat', 'thighL|chair-seat', 'thighR|chair-seat', 'handL|thighL', 'handR|thighR'],
  },
};
