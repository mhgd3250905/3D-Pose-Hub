// h-wall-backhand-wrist-stretch 手背撑墙腕伸拉伸 (Wall Backhand Wrist Stretch) · antigravity/fitness-r14-anti
// Stance: facing a wall at ~1 arm's length, split stance (left foot forward, right foot back, soft knees, flat soles pinned 0.0 mm).
// Arms: both arms extended straight forward at shoulder height (elbow >= 174 deg throughout, gate >= 170 deg); wrists flexed downward
// with the BACKS of both hands resting flat and pinned (0.0 mm drift) against the wall face (z = WALL_Z) and fingers pointing straight DOWN.
// Motion (6.0 s, 180 frames at 30 fps, exact f179 == f0 loop):
//   - 0.00..0.25 s: start setup (horizontal shoulder-height straight arms, ~90 deg wrist flexion, soft split-stance knees)
//   - 0.25..1.60 s: slowly press body forward/down toward the wall along the straight-arm arc around the pinned wrists -> wrist flexion deepens to ~104 deg
//   - 1.60..4.40 s: steady stretch hold (coverFrame = 90 at t = 3.0 s)
//   - 4.40..5.75 s: smoothly return to start pose -> 5.75..6.00 s settled at exact f0.
// Coordinate frame: upright +Y, facing +Z (wall at z = WALL_Z, yaw = 180 facing -Z), body left = +X, body right = -X, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { lerp, win, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const D2R = Math.PI / 180;

export const CAL = {
  ANK_Y: 0.0840,
  WALL_Z: 0.500,
  DORSAL_OFF: 0.0215, // wrist pivot offset in front of wall so dorsal skin (back of hand) sits flush on wall (same as t-quadruped-backhand-press)
  WY: 1.335,          // pinned wrist height (shoulder height in soft-knee split stance at u = 0)
  WX: 0.188,          // shoulder-width hand spacing
  FL: [0.125, 0.14],  // front left foot [x, z]
  FR: [-0.125, -0.17],// back right foot [x, z] (soft rear knee ~166 deg at u = 0, zero reach clamp)
  ELB_DEG: 174.8,     // straight arms >= 170 deg across entire cycle
};

const WZ = CAL.WALL_Z - CAL.DORSAL_OFF;
const ARM_R = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB_DEG * D2R));

// 6.0 s stretch loop: 0.25 s start -> 1.35 s press forward -> 2.80 s hold -> 1.35 s return -> 0.25 s start
export const stretchAt = t => (t < 4.40 ? win(t, 0.25, 1.60) : 1 - win(t, 4.40, 5.75));

export function bodyState(t) {
  const u = stretchAt(t);
  // Arm angle below horizontal moves 0 deg -> 14 deg: shoulders advance +14.4 mm toward wall & deepen wrist flexion 90 -> 104 deg while elbows stay 174.8 deg straight
  const thetaDeg = lerp(0.0, 14.0, u);
  const leanDeg = lerp(2.0, 4.0, u);
  const sy = CAL.WY - ARM_R * Math.sin(thetaDeg * D2R);
  const sz = WZ - ARM_R * Math.cos(thetaDeg * D2R);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +leanDeg.toFixed(3)]] };
  const shOff = bodyX([0, 0, 0], hips, []).up(REST.shoulderCenter);
  const pel = [0, +(sy - shOff[1]).toFixed(5), +(sz - shOff[2]).toFixed(5)];
  return { u, pel, hips, leanDeg, thetaDeg, sy, sz };
}

// Both backs of hands pinned flat on the wall face (normal = -Z palm facing body -> back of hand +Z flush on wall; finger = -Y straight down)
const wallHand = s => {
  const g = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    relax: 0,
    wrist: r4([g * CAL.WX, CAL.WY, WZ]),
    finger: [0, -1, 0],
    normal: [0, 0, -1],
    pole: r4([g * 0.26, CAL.WY - 0.30, WZ - 0.24]),
  };
};

const P = build(DUR, {
  pelvis: t => bodyState(t).pel,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +bodyState(t).leanDeg.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: wallHand('left'), right: wallHand('right') },
  feet: {
    left: { mode: 'floor', at: CAL.FL, heading: 0, pole: [0.14, 0.50, 0.85] },
    right: { mode: 'floor', at: CAL.FR, heading: 0, pole: [-0.14, 0.50, 0.50] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: stretchAt });

// Flat extended fingers pressing straight down on the wall face via v5r2.hands; level neutral head gaze toward wall
const perFrame = (dur, fn) => Array.from({ length: Math.round(dur * 30) }, (_, i) => fn(i / 30));
const FLAT_HAND = [0, 0, 0, 4, 0, 0, 0, 2, 0, 0, 0, 4, 0, 0, 0, 6, 0, -8, 0];
const headTrack = perFrame(DUR, t => [+lerp(-2, -4, stretchAt(t)).toFixed(2), 0, 0]);

export const probe = { stretchAt, bodyState, WZ, ARM_R };

export default {
  id: 'h-wall-backhand-wrist-stretch',
  name: '手背撑墙腕伸拉伸',
  nameEn: 'Wall Backhand Wrist Stretch',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5r2: {
    fps: 30,
    head: headTrack,
    hands: { left: perFrame(DUR, () => FLAT_HAND), right: perFrame(DUR, () => FLAT_HAND) },
  },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: {
    dir: [-0.90, 0.16, -0.42],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'],
    pad: 0.20,
    k: 0.96,
    drift: 0,
    at: 3.0,
    fitTimeline: true,
  },
  frame: { mode: 'fit', width: 840, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    { type: 'wall', at: [0, 0, CAL.WALL_Z], yaw: 180, size: [1.5, 2.2, 0.12], base: '#2a2c31' },
  ],
  keyFrames: [0.0, 0.90, 3.0, 5.9667],
  qa: {
    pins: [
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
      { c: 'handL', when: 'always' },
      { c: 'handR', when: 'always' },
    ],
    straight: [
      { j: 'elbow.left', min: 170, when: 'always' },
      { j: 'elbow.right', min: 170, when: 'always' },
    ],
    allowContact: ['handL|wall', 'handR|wall', 'footL|floor', 'footR|floor'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
