// h-standing-trunk-rotation 站姿锁髋转体 · antigravity/fitness-b6-anti
// Standing slightly wider than shoulder-width, soft athletic knees (~168 deg), pelvis/knees/feet locked facing straight ahead (+Z).
// Both arms held straight-forward at shoulder height with palms facing each other one-fist apart (~12 cm gap).
// Chest & arms & head rotate together cleanly 45 deg right -> 1s hold -> center -> 45 deg left -> 1s hold -> center (2-1-2, 10 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, ez, reach, rotV, add, bodyX } from './_fb4a-body.mjs';

const DUR = 10.0;
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 168);
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STAND_R));
const pelPos = [0, +PY0.toFixed(5), 0];
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] };

// -deg around +Y turns chest RIGHT (-X); +deg turns chest LEFT (+X)
function yawAt(t) {
  if (t < 0.25 || t > 9.75) return 0;
  if (t < 2.0) return -45 * ez((t - 0.25) / 1.75);
  if (t < 3.0) return -45;
  if (t < 5.0) return -45 * (1 - ez((t - 3.0) / 2.0));
  if (t < 7.0) return 45 * ez((t - 5.0) / 2.0);
  if (t < 8.0) return 45;
  return 45 * (1 - ez((t - 8.0) / 1.75));
}

function handAt(side, t) {
  const yaw = yawAt(t);
  const X = bodyX(pelPos, hipsFixed, [[[0, 1, 0], yaw]]);
  const S = X.shoulder(side);
  const sx = sg(side);
  // In chest frame (+Z forward, +X left): wrists held straight-ish ahead at shoulder height ~0.41 m, inward to ±0.063 m (~12.6 cm = one-fist gap!)
  const wLocal = [-sx * 0.125, 0.0, 0.415];
  const fLocal = [0, 0, 1];
  // Palm faces opposite normal: left palm faces right (-X) => normal [+1,0,0]; right palm faces left (+X) => normal [-1,0,0]
  const nLocal = [sx, 0, 0];
  const pLocal = [sx * 0.18, -0.14, 0.18];
  const rw = v => rotV(v, [0, 1, 0], yaw);
  return {
    wrist: add(S, rw(wLocal)).map(v => +v.toFixed(5)),
    finger: rw(fLocal).map(v => +v.toFixed(5)),
    normal: rw(nLocal).map(v => +v.toFixed(5)),
    pole: add(S, rw(pLocal)).map(v => +v.toFixed(5)),
  };
}

const armHand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => handAt(s, t).wrist,
  finger: t => handAt(s, t).finger,
  normal: t => handAt(s, t).normal,
  pole: t => handAt(s, t).pole,
});

const foot = s => ({
  mode: 'free', frame: 'world',
  ankle: [sg(s) * 0.165, ANKLE_Y, 0],
  rot: [[[0, 1, 0], sg(s) * 4]],
  pole: [sg(s) * 0.19, 0.50, 0.90],
});

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: [[[0, 1, 0], yawAt]] }, // head stays aligned with chest seamlessly!
  hands: { left: armHand('left'), right: armHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { rot: t => Math.abs(yawAt(t)) / 45 });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-standing-trunk-rotation',
  name: '站姿锁髋转体',
  nameEn: 'Standing Hip-Locked Trunk Rotation',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'rot', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.24, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 800, cx: 512, cy: 520 },
  stillAt: 2.5,
  props: [],
  keyFrames: [0.1, 2.5, 5.0, 7.5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: [],
  },
};
