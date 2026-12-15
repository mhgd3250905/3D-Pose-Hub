import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const duration = 9;
const shift = keys([[0, 0], [0.25, 0], [1.2, 1], [7.85, 1], [8.70, 0]], duration);
const lift = keys([[0, 0], [1.20, 0], [1.90, 1], [7.45, 1], [7.85, 0]], duration);
const squat = keys([[0, 0], [1.65, 0], [2.95, 1], [6.05, 1], [7.45, 0]], duration);

const roll = {"left":[[0,-49.3],[9,-49.2],[14,-48.4],[19,-46.7],[29,-42.2],[34,-40.9],[50,-40.8],[56,-41.3],[61,-42.9],[66,-46.1],[71,-50.9],[79,-60.1],[83,-63.8],[86,-65.4],[90,-65.8],[183,-65.7],[186,-64.6],[190,-61.7],[201,-50.2],[207,-45.2],[213,-42.2],[219,-41],[238,-41.1],[242,-42.3],[251,-46.8],[256,-48.6],[260,-49.2],[270,-49.3]],"right":[[0,49.3],[9,49.2],[14,48],[19,45.4],[29,38],[34,35.8],[53,35.9],[59,38.2],[64,42.1],[68,46.3],[78,59.2],[82,63.5],[86,66],[90,66.5],[183,66.4],[186,65.2],[190,62.2],[194,57.8],[203,47],[209,41.1],[215,37.4],[222,35.6],[236,35.6],[238,36],[242,38.2],[250,44.8],[255,47.9],[260,49.2],[270,49.3]]};
function balanceArm(side) {
  const sign = sg(side);
  const flexion = t => 14 + 74 * squat(t);
  const abduction = t => 11 + (side === 'right' ? 22 : 15) * shift(t);
  return {
    mode: 'free', frame: 'chest',
    elbowTwist: t => {
      const f = 30 * t, rows = roll[side];
      const j = rows.findIndex(([i]) => i >= f);
      if (j <= 0) return rows[0][1];
      const [a,x] = rows[j-1], [b,y] = rows[j];
      return x + (y-x) * (f-a) / (b-a);
    },
    wrist: t => armWrist(side, flexion(t), abduction(t), 0.461),
    finger: t => armDir(side, flexion(t), abduction(t)),
    normal: [-sign, 0, 0], poleUp: [sign * 0.55, 1.06, -0.33],
  };
}

const motion = build(duration, {
  pelvis: t => [-0.106 * shift(t) - 0.014 * squat(t), 0.951 - 0.023 * shift(t) - 0.252 * squat(t), 0.017 - 0.18 * squat(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], t => 32 * squat(t)], [[0, 0, 1], t => 4 * shift(t)]] },
  chest: { waist: [[[1, 0, 0], t => -7 * squat(t)]] },
  hands: { left: balanceArm('left'), right: balanceArm('right') },
  feet: {
    right: { mode: 'floor', at: [-0.12, 0], heading: -7, pitch: 0, pole: t => [-0.35 + 0.303 * shift(t) - 0.033 * squat(t), 0.58, 0.88] },
    left: { mode: 'floor', at: t => [0.12 - 0.05 * lift(t), 0.015 + 0.175 * squat(t)],
      heading: 5, pitch: t => -8 * squat(t), lift: t => 0.055 * lift(t) + 0.10 * squat(t),
      pole: t => [0.35 - 0.18 * shift(t), 0.62, 1.03] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });

export default {
  id: 't-footwork-single-leg-squat-hold-r2', revisionOf: 't-footwork-single-leg-squat-hold', alignBendPlanes: true,
  name: '低位单腿半蹲保持',
  nameEn: 'Low Single-Leg Squat Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-abductors'], side: 'right', pulseTrack: 'squat', pulseBase: 0.29 },
  camera: { dir: [-0.72, 0.21, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.15, k: 1, at: 4.5, drift: 0 },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 515 },
  props: [], stillAt: 4.5, keyFrames: [0, 1.2, 1.9, 2.95, 4.5, 6.05, 7.45, 7.85, 9],
  qa: { pins: [{ c: 'footR', when: 'always' }], allowContact: [] },
};
