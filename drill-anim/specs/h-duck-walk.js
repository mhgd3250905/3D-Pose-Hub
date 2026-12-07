// h-duck-walk 深蹲鸭子步 · antigravity/fitness-b4
// Deep squat heels flat, chest proud, arms forward. Weight shifts onto stance foot -> opposite foot steps 0.16 m forward cleanly off floor
// (4 steps forward 0..4s, then 4 steps backward 4..8s back to start, 1 s per step). Constant hip Y height.
import { build, keys, armWrist, armDir } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { sg } from './_fb4a-body.mjs';

const DUR = 8.0, FPS = 30, STEP_LEN = 0.16, FX = 0.175;
// 8 steps x 1.0s: 4 forward (+Z: right, left, right, left), 4 backward (-Z: left, right, left, right)
const order = ['right', 'left', 'right', 'left', 'left', 'right', 'left', 'right'];
const footZ = { left: 0, right: 0 }, shiftX = [[0, 0]], shiftZ = [[0, 0]], steps = [];
for (const [idx, side] of order.entries()) {
  const planted = side === 'left' ? 'right' : 'left';
  const dir = idx < 4 ? 1 : -1;
  const t0 = idx * 1.0, tLift = t0 + 0.25, tLand = t0 + 0.80, tEnd = t0 + 1.0;
  // Shift lateral CoM gently toward stance foot before unweighting swing leg; midpoint z follows center between feet
  const xSup = sg(planted) * 0.042;
  shiftX.push([tLift, xSup], [tLand, xSup]);
  const zMid0 = (footZ.left + footZ.right) / 2;
  footZ[side] += dir * STEP_LEN;
  const zMid1 = (footZ.left + footZ.right) / 2;
  shiftZ.push([tLift, zMid0 - 0.04], [tLand, zMid1 - 0.04]);
  if (idx === 3) shiftX.push([3.95, 0]);
  steps.push({ side, t0, tLift, tLand, tEnd, dir });
}
const pelX = keys(shiftX, DUR);
const pelZ = keys(shiftZ, DUR);

function footAt(side, t) {
  let z = 0, clear = 0;
  for (const s of steps) {
    if (s.side !== side) continue;
    if (t >= s.tLand) z += s.dir * STEP_LEN;
    else if (t > s.tLift) {
      const u = (t - s.tLift) / (s.tLand - s.tLift);
      z += s.dir * STEP_LEN * (1 - Math.cos(Math.PI * u)) / 2;
      clear += 0.055 * Math.sin(Math.PI * u) ** 2;
    }
  }
  return [z, clear];
}

const foot = side => ({
  mode: 'floor',
  at: t => [sg(side) * FX, +footAt(side, t)[0].toFixed(4)],
  lift: t => +footAt(side, t)[1].toFixed(4),
  pitch: 0,
  heading: sg(side) * 10,
  pole: t => [sg(side) * 0.56, 0.50, +(footAt(side, t)[0] + 0.85).toFixed(4)],
});

const hand = side => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: armWrist(side, 96, 12, 0.46),
  finger: armDir(side, 96, 12),
  normal: [-sg(side), 0, 0],
  poleUp: [sg(side) * 0.40, 1.15, -0.15],
});

const PY_SQUAT = 0.355; // constant deep-squat hip height ("髋高度不变")
const P = build(DUR, {
  pelvis: t => [+pelX(t).toFixed(5), PY_SQUAT, +pelZ(t).toFixed(5)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 34]] },
  chest: { waist: [[[1, 0, 0], -6]] }, // keep chest relatively proud/upright
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { walk: t => Math.max(footAt('left', t)[1], footAt('right', t)[1]) / 0.055 });

const relaxHand = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-duck-walk',
  name: '深蹲鸭子步',
  nameEn: 'Duck Walk',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: relaxHand, right: relaxHand } },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'walk', pulseBase: 0.3 },
  camera: { dir: [1, 0.16, 0.14], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1.0, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 760, cx: 512, cy: 520 },
  stillAt: 2.5,
  props: [],
  keyFrames: [0.1, 1.5, 3.5, 5.5],
  qa: {
    pins: [],
    hipFlexMax: 155,
    allowContact: ['thighL|shinL', 'thighR|shinR', 'thighL|torso', 'thighR|torso'],
  },
};
