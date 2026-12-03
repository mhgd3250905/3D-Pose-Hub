// h-quadruped-palm-lift 四足跪撑掌根主动抬离 (quadruped palm-heel lift pulses) · full-body-gaps-r3-anti.
// Quadruped on hands and knees (hands under shoulders, knees under hips, toes tucked, flat neutral back).
// Keep elbows locked (~178 deg) and finger roots (MCP) / fingertips pressed into the mat while actively
// lifting both palm heels off the mat (~50 deg metacarpal lift, wrist extension ~90 -> ~140 deg),
// pause 1 s at the peak, then lower slowly with control back to flat palms.
// Geometry combines quadBody (neck-relief-floor-r1 / w-bird-dog-r1) with the V5 MCP-pivot palm lift from t-kneeling-wrist-pushup.
// Head +X, face down (-Y), body left -Z, body right +Z.
// Loop 10 s = 2 reps of 5 s: 0.4 s flat, 1.0 s lift, 1.0 s top hold, 2.4 s slow lower, 0.2 s flat.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, fingersFlatUnderLift, V } from '../lib/flare2-r3.mjs';

const DUR = 10;
const KL = [-0.5101, 0.0364, -0.0857];
const KR = [-0.51, 0.0364, 0.0775];
const HX = -0.045, HZ = 0.19;
const MY = t => { const u = lift(t); return 0.0405 - 0.0249 * (1.5 * u - 0.5 * u * u); };
const OFF = -8.8;
const LIFT = 59.2;
const MCP = 0.080;
const YAW = 12;

const rep = t0 => [[t0, 0], [t0 + 0.4, 0], [t0 + 1.4, 1], [t0 + 2.4, 1], [t0 + 4.8, 0], [t0 + 5.0, 0]];
const lift = keys([...rep(0), ...rep(5).slice(1)], DUR);
const ang = t => OFF + LIFT * lift(t);

const hand = s => {
  const sg = s === 'left' ? -1 : 1; // body left = -Z, right = +Z
  const f0 = V.norm(V.rot([1, 0, 0], [0, 1, 0], sg * YAW));
  const a0 = [1, 0, 0];
  const M = t => [HX + MCP, MY(t), sg * HZ];
  const R = (v, t) => V.rot(v, [0, 0, -1], ang(t)); // +ang lifts wrist end (+Y) while pivoting at MCP
  return {
    mode: 'free',
    frame: 'world',
    relax: 0,
    poleUp: [sg * 0.18, 0.95, -0.24],
    wrist: t => V.sub(M(t), V.mul(R(a0, t), MCP)).map(x => +x.toFixed(5)),
    finger: t => R(f0, t).map(x => +x.toFixed(5)),
    normal: t => R([0, -1, 0], t).map(x => +x.toFixed(5)),
  };
};

const P = build(DUR, {
  pelvis: [-0.4559, 0.4446, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 7.778]] },
  chest: { waist: [[[0, 0, 1], 0.02]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0356, -0.0857] },
    right: { mode: 'floor', at: [-0.868, 0.0775], heading: 90, pitch: 62, pole: [-0.515, 0.0356, 0.0775] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: KL, weight: 4 },
    { type: 'mid', limb: 'rightLeg', at: KR, weight: 4 },
    { type: 'reach', limb: 'leftArm', angle: 178, weight: 20 },
    { type: 'reach', limb: 'rightArm', angle: 178, weight: 20 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => -0.045 + 0.024 * lift(t), weight: 3 },
  ],
  solve: { vars: ['px', 'py', 'h0', 'c0'], reg: { px: 0.01, py: 0.01, h0: 0.02, c0: 0.2 }, iters: 60 },
}, { lift });

const ext = u => -29.0 + 93.0 * u - 11.2 * u * u;
const fingers = t => fingersFlatUnderLift(ext(lift(t)));

export default {
  id: 'h-quadruped-palm-lift',
  name: '四足跪撑掌根主动抬离',
  nameEn: 'Quadruped Palm-Heel Lift Pulses',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, fingers), right: perFrame(DUR, fingers) } },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: {
    dir: [-0.3, 0.25, 1],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'],
    pad: 0.14, k: 1, drift: 0, at: 1.9, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 540 },
  stillAt: 1.9,
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 1.9, 3.8, 6.9],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
  },
};
