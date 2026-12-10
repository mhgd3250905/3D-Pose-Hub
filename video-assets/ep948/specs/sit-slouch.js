// sit-slouch 久坐塌腰（EP.948 @hook 新动作 · 草稿）· 坐姿取自 o-seated-glute-squeeze（同椅、同手位、同脚位），只换躯干时间线。
// World up +Y, front +Z, body left +X. 坐定 1.2 s 不动 → 3.0 s 慢慢塌腰：骨盆后倾 10°、腰屈 35°（躯干前塌 25°）、骨盆后移 3 cm。
// 头颈随胸椎走（本 rig 头颈与胸刚性），双手始终放大腿，椅子不动。不是循环动作：结尾停在塌腰姿势。
import { build } from '../../../drill-anim/lib/home-anim.mjs';

const DURATION = 4;
const SETTLE = 1.2;
// 0 → 1：坐定段保持 0；塌腰段余弦缓入缓出到 1，结尾不回卷
const slouchAt = t => { const u = Math.min(1, Math.max(0, (t - SETTLE) / (DURATION - SETTLE))); return (1 - Math.cos(Math.PI * u)) / 2; };
const pitchAxis = [1, 0, 0];

function thighHand(side, sign) {
  // 坐定：手掌平放中段大腿（沿用 o-seated-glute-squeeze 的 V5 接触）。
  // 塌腰时：手顺大腿滑向膝盖、手指下压搭在大腿上（手掌随之抬起，手腕不再别着）；肘从「外上」转到「外后」，
  // 上臂自然垂在体侧、前臂顺着大腿斜下去。touch 的 clear 量的是整只手的最小间隙，所以手指一压低，掌根就自动抬起来。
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
  id: 'sit-slouch',
  name: '久坐塌腰',
  nameEn: 'Seated Slouch',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  timeline: { duration: DURATION, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'both' },
  camera: {
    // 斜前 3/4：从人的右前方看，人朝画面右（与本期侧面镜头的「人朝画面右」一致）
    dir: [-1, 0.16, 0.48],
    fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.19, k: 0.96, drift: 0, at: 2.6, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 800, height: 840, cx: 512, cy: 520 },
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.45, width: 0.44, depth: 0.42 }],
  stillAt: 2.6,
  keyFrames: [0, 1.2, 2.6, 3.9667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['pelvis|chair-seat', 'thighL|chair-seat', 'thighR|chair-seat', 'handL|thighL', 'handR|thighR'],
  },
};
