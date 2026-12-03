// h-wall-half-kneeling-thoracic-sweep 半跪靠墙胸椎主动转体 (wall-pinned half-kneeling thoracic sweep) · full-body-gaps-r3-anti.
// Half-kneeling alongside a wall (+X side): wall-side (left) leg forward (~90 deg) pinning the pelvis square forward,
// right knee kneeling on the mat (~90 deg). Both arms start reaching straight forward at shoulder height;
// the wall-side (left) arm sweeps up overhead and back in a wide semicircle close to the wall while the chest
// rotates open toward the wall and the eyes/head follow the sweeping hand, then sweeps back forward.
// Frame: head +Y, front +Z, body left +X.
// Loop 8 s = 1 slow rep: 0.4 s rest, 2.8 s sweep open, 1.6 s end hold, 2.8 s sweep back, 0.4 s rest.
import { add, build, keys, mul, norm, REST, rot, sub, UA, FA } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 8;
const p = keys([[0, 0], [0.4, 0], [3.2, 1], [4.8, 1], [7.6, 0]], DUR);
const PELVIS0 = [0, 0.5034, 0.065];
const WAIST_REST = [0, 1.08554168, 0.0040458];
const WAIST_OFF = sub(WAIST_REST, PELVIS0.map((x, i) => REST.pelvis[i])); // actually rest waist offset from rest pelvis
const waistOffsetFromPelvis = sub(WAIST_REST, REST.pelvis);
const ROT = 55; // thoracic yaw toward +X wall (deg)
const AR = (UA + FA) * 0.998; // ~0.4838 m -> straight arm (~173-176 deg) without hyperextending
const WALL_X = 0.285;
const SWEEP_X = 0.200; // wrist X stays ~85 mm inside wall face (arm/hand clear wall by >= 5 mm)

const shWorld = (side, t) => {
  const waistW = add(PELVIS0, waistOffsetFromPelvis);
  const shLocal = sub(REST.shoulder(side), WAIST_REST);
  return add(waistW, rot(shLocal, [0, 1, 0], ROT * p(t)));
};

const leftArm = t => {
  const S = shWorld('left', t);
  const ang = (176 * p(t)) * Math.PI / 180;
  const dx = SWEEP_X - S[0];
  const rem = Math.sqrt(Math.max(0.01, AR * AR - dx * dx));
  const dir = norm([dx, rem * Math.sin(ang), rem * Math.cos(ang)]);
  const wrist = add(S, mul(dir, AR));
  // Keep palm normal mostly inward (-X) and smoothly pitching toward +Y at full back open so forearm doesn't twist
  const nRaw = [-1, 0.65 * p(t), 0];
  const nPerp = norm(sub(nRaw, mul(dir, dir[0] * nRaw[0] + dir[1] * nRaw[1] + dir[2] * nRaw[2])));
  const pole = add(S, [0.18, -0.25 * (1 - p(t)), -0.15]);
  return { wrist, finger: dir, normal: nPerp, pole };
};

const rightArm = t => {
  const S = shWorld('right', t);
  const target = [-0.14, S[1], S[2] + AR];
  const dir = norm(sub(target, S));
  const wrist = add(S, mul(dir, AR));
  return { wrist, finger: dir, normal: [1, 0, 0] };
};

const P = build(DUR, {
  pelvis: PELVIS0,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 1, 0], t => ROT * p(t)]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => leftArm(t).wrist,
      finger: t => leftArm(t).finger,
      normal: t => leftArm(t).normal,
      pole: t => leftArm(t).pole,
    },
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => rightArm(t).wrist,
      finger: t => rightArm(t).finger,
      normal: [1, 0, 0],
      poleLow: [-0.28, 0.85, 0.25],
    },
  },
  feet: {
    left: { mode: 'floor', at: [0.12, 0.47], heading: 3, pitch: 0 },
    right: { mode: 'free', frame: 'world', ankle: [-0.09, 0.0515, -0.36], rot: [[[1, 0, 0], 154.8]], pole: [-0.085, 0, 0.40] },
  },
  constraints: [{ type: 'mid', limb: 'rightLeg', at: [-0.087, 0.0465, 0.0496], axes: [0, 1, 0], weight: 3 }],
  solve: { vars: ['py'], reg: { py: 0.1 } },
}, { sweep: p });

// Gaze tracks sweeping left hand: slight upward tilt at overhead + additional left turn toward rear hand
const headRow = t => {
  const q = p(t);
  const flex = -18 * Math.sin(Math.PI * q);
  const lat = 0;
  const rotDeg = 32 * q;
  return [+flex.toFixed(2), lat, +rotDeg.toFixed(2)];
};

const flat = () => SHAPES.flat;

export default {
  id: 'h-wall-half-kneeling-thoracic-sweep',
  name: '半跪靠墙胸椎主动转体',
  nameEn: 'Wall-Pinned Half-Kneeling Thoracic Sweep',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  alignBendPlanes: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: {
    fps: 30,
    head: perFrame(DUR, headRow),
    hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) },
  },
  highlight: { groups: ['obliques', 'scapular', 'chest'], side: 'left', pulseTrack: 'sweep', pulseBase: 0.3 },
  camera: {
    dir: [-0.95, 0.24, 0.72],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.16, k: 0.96, drift: 0, at: 4.0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 530 },
  stillAt: 4.0,
  props: [
    { type: 'mat', at: [0, 0, 0.06], size: [0.54, 1.27, 0.006] },
    { type: 'wall', at: [WALL_X, 0, 0.05], size: [1.8, 2.2, 0.12], yaw: -90, base: '#2a2c31' },
  ],
  keyFrames: [0.2, 1.8, 4.0, 6.2],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'rightKnee' }],
    allowContact: [],
    straight: [{ j: 'elbow.left', min: 168 }, { j: 'elbow.right', min: 168 }],
  },
};
