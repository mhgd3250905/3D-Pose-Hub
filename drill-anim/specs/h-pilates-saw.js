// h-pilates-saw 分腿坐锯式转体前伸 · antigravity/fitness-b5-anti
// Seated upright on mat, legs straight in a wide straddle (~38 deg each side, toes up). Arms out in a T.
// Cycle (9 s): 1) twist torso left (+Y yaw) & hinge forward so RIGHT hand saws cleanly outside LEFT little toe while LEFT arm sweeps back;
// return upright center; 2) twist torso right (-Y yaw) & hinge forward so LEFT hand saws outside RIGHT little toe; return upright center.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX, lerp } from './_fb4a-body.mjs';

const DUR = 9.0;
const SP = 38;
const LEGR = reach(TH, SH, 173);
const ARMR = reach(UA, FA, 173);
const PY = 0.138;
const HIP_LEAN = 12; // fixed hip lean keeps hip joints stationary in world space -> 0 mm ankle drift & 0 reach clamp!

// Left side reach (t 0..4.5): twist +38° toward +X leg, fold forward; Right side (t 4.5..9): twist -38° toward -X leg
function poseAt(t) {
  const lt = t % 4.5;
  const side = t < 4.5 ? 1 : -1; // +1 = reach toward LEFT (+X) foot with RIGHT arm; -1 = reach toward RIGHT (-X) foot with LEFT arm
  let tw = 0, fld = 0;
  if (lt >= 0.3 && lt < 1.3) tw = ez((lt - 0.3) / 1.0);
  else if (lt >= 1.3 && lt < 3.1) tw = 1;
  else if (lt >= 3.1 && lt < 4.1) tw = 1 - ez((lt - 3.1) / 1.0);

  if (lt >= 1.0 && lt < 2.0) fld = ez((lt - 1.0) / 1.0);
  else if (lt >= 2.0 && lt < 2.6) fld = 1;
  else if (lt >= 2.6 && lt < 3.6) fld = 1 - ez((lt - 2.6) / 1.0);

  const yaw = side * 38 * tw;
  const hipLean = HIP_LEAN;
  const waistBend = 2 + 38 * fld;
  return { side, tw, fld, yaw, hipLean, waistBend };
}

const pelPos = [0, PY, 0];
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], HIP_LEAN]] };
const hipsAt = () => hipsFixed;
const waistAt = t => [[[1, 0, 0], poseAt(t).waistBend], [[0, 1, 0], poseAt(t).yaw]];

// Fixed seated straddle ankles on mat top (flat heels resting calmly, toes pointing straight up)
const hipW = s => bodyX(pelPos, hipsFixed, []).hip(s);
const anklePos = s => {
  const h = hipW(s), a = sg(s) * SP * Math.PI / 180;
  return [+(h[0] + LEGR * Math.sin(a)).toFixed(5), 0.080, +(h[2] + LEGR * Math.cos(a)).toFixed(5)];
};
const toeOuter = s => {
  const ak = anklePos(s), a = sg(s) * SP * Math.PI / 180;
  return [ak[0] + sg(s) * 0.065, 0.22, ak[2] + 0.04 * Math.cos(a)];
};

function handAt(sideName, t) {
  const p = poseAt(t);
  const X = bodyX(pelPos, hipsAt(t), waistAt(t));
  const S = X.shoulder(sideName);
  const sy = sg(sideName);
  // T-arm direction rotated with waist yaw around Y
  const tDir = rotV([sy * 0.98, 0.05, 0.16], [0, 1, 0], p.yaw);
  const isFrontReach = (p.side === 1 && sideName === 'right') || (p.side === -1 && sideName === 'left');
  const isBackArm = (p.side === 1 && sideName === 'left') || (p.side === -1 && sideName === 'right');

  let dir = tDir;
  if (isFrontReach && p.fld > 0.001) {
    const targetSide = p.side === 1 ? 'left' : 'right';
    const goal = toeOuter(targetSide);
    const rDir = nrm(sub(goal, S));
    dir = nrm(lerp(tDir, rDir, p.fld));
  } else if (isBackArm && p.fld > 0.001) {
    const bDir = nrm(rotV([sy * 0.35, 0.28, -0.90], [0, 1, 0], p.yaw * 0.5));
    dir = nrm(lerp(tDir, bDir, p.fld));
  }
  const W = add(S, mul(dir, ARMR));
  const normal = isBackArm && p.fld > 0.4 ? [0, 1, 0] : [0, -1, 0];
  const pole = add(S, add(mul(dir, 0.24), [sy * 0.10, -0.10, -0.16]));
  return { wrist: W.map(v => +v.toFixed(5)), finger: dir.map(v => +v.toFixed(5)), normal, pole: pole.map(v => +v.toFixed(5)) };
}

const handSide = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => handAt(s, t).wrist,
  finger: t => handAt(s, t).finger,
  normal: t => handAt(s, t).normal,
  pole: t => handAt(s, t).pole,
});

const foot = s => {
  const ak = anklePos(s);
  return {
    mode: 'free', frame: 'world',
    ankle: ak,
    rot: [[[1, 0, 0], -78], [[0, 1, 0], sg(s) * SP]],
    pole: [+(ak[0] * 0.65).toFixed(4), 0.72, +(ak[2] * 0.55).toFixed(4)],
  };
};

const P = build(DUR, {
  pelvis: pelPos,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => poseAt(t).hipLean]] },
  chest: { waist: [[[1, 0, 0], t => poseAt(t).waistBend], [[0, 1, 0], t => poseAt(t).yaw]] },
  hands: { left: handSide('left'), right: handSide('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { saw: t => poseAt(t).fld });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-pilates-saw',
  name: '分腿坐锯式转体前伸',
  nameEn: 'Seated Pilates Saw',
  sourceBatch: 'fitness-b5-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['obliques', 'hamstrings', 'erectors'], side: 'both', pulseTrack: 'saw', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.52, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 2.25, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.25,
  props: [{ type: 'mat', at: [0, 0, 0.25], size: [1.5, 1.1, 0.006], yaw: 0 }],
  keyFrames: [0.2, 2.25, 4.5, 6.75],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
