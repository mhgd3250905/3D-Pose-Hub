// h-chair-seated-knee-tuck 坐椅屈膝收腹 (Chair-Seated Knee Tuck, chair) · fitness-r14-anti batch 31.
// Sit near the front edge of a sturdy chair, leaning torso back smoothly (~33 deg) while gripping
// the left and right outer edges of the seat with both hands for support. Start with both legs
// parallel and extended forward hovering off the floor (knee ~155 deg), draw both knees up together
// toward the chest while crunching the upper abs subtly inward (knee ~53 deg), pause briefly at
// peak tuck, then extend both legs smoothly back out without touching the floor.
// Tempo: 0.4s extended start, 1.2s tuck in, 0.7s peak hold, 1.4s extend out, 0.3s reset
// (4.0 s/rep, 2 reps = 8.0 s loop; bilateral).
// Frame: facing +Z, head +Y, body left = +X.
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';
import { ez, lerp, nrm } from './_fb4a-body.mjs';

const DUR = 8.0, REP = 4.0;
export const tuckOf = t => {
  const x = ((t % REP) + REP) % REP;
  if (x < 0.4) return 0;
  if (x < 1.6) return ez((x - 0.4) / 1.2);
  if (x < 2.3) return 1;
  if (x < 3.7) return 1 - ez((x - 2.3) / 1.4);
  return 0;
};

export const CAL = {
  SEAT_Y: 0.45,
  CHAIR_Z: -0.06,          // seat z in [-0.28, +0.16], x in [-0.23, +0.23], back at z=-0.28
  PEL: [0, 0.588, 0.135],  // seated near front half of chair seat, generous backrest clearance
  HIP_TILT0: -37.0,
  HIP_TILT1: -34.0,
  WAIST_FLEX0: 4.0,
  WAIST_FLEX1: 12.0,
  HAND_X: 0.240,
  HAND_Y: 0.480,
  HAND_Z: -0.045,
  LEG_X: 0.105,
  ANK0: [0.105, 0.36, 0.945],
  ANK1: [0.105, 0.42, 0.505],
  FOOT_PITCH0: 18,
  FOOT_PITCH1: 28,
  HEAD_FLEX0: 16,
  HEAD_FLEX1: 12,
};

const hand = s => {
  const sx = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    relax: 0,
    wrist: r4([sx * CAL.HAND_X, CAL.HAND_Y, CAL.HAND_Z]),
    finger: r4(nrm([sx * 0.58, -0.46, 0.67])),
    normal: r4(nrm([-sx * 0.48, -0.88, 0.0])),
    pole: r4([sx * 0.34, 0.72, -0.325]),
  };
};

const foot = s => {
  const sx = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    ankle: t => {
      const u = tuckOf(t);
      return r4([
        sx * CAL.LEG_X,
        lerp(CAL.ANK0[1], CAL.ANK1[1], u),
        lerp(CAL.ANK0[2], CAL.ANK1[2], u),
      ]);
    },
    rot: [[[1, 0, 0], t => +lerp(CAL.FOOT_PITCH0, CAL.FOOT_PITCH1, tuckOf(t)).toFixed(2)]],
    pole: r4([sx * CAL.LEG_X, 1.25, 0.805]),
  };
};

const P = build(DUR, {
  pelvis: CAL.PEL,
  hips: {
    up: [0, 1, 0],
    front: [0, 0, 1],
    rot: [[[1, 0, 0], t => +lerp(CAL.HIP_TILT0, CAL.HIP_TILT1, tuckOf(t)).toFixed(4)]],
  },
  chest: {
    waist: [[[1, 0, 0], t => +lerp(CAL.WAIST_FLEX0, CAL.WAIST_FLEX1, tuckOf(t)).toFixed(4)]],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { tuck: tuckOf });

// Fingers curled smoothly over the outer edges of the chair seat
const CUP_EDGE = [28, 42, 34, 4, 28, 42, 34, 1, 28, 42, 34, 3, 28, 42, 34, 6, 30, 22, 22];
const gripTrack = perFrame(DUR, () => CUP_EDGE);
const headTrack = perFrame(DUR, t => [+lerp(CAL.HEAD_FLEX0, CAL.HEAD_FLEX1, tuckOf(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-chair-seated-knee-tuck',
  name: '坐椅屈膝收腹',
  nameEn: 'Chair-Seated Knee Tuck',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headTrack, hands: { left: gripTrack, right: gripTrack } },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'tuck', pulseBase: 0.3 },
  camera: {
    dir: [0.82, 0.22, 0.56],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'pelvis', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle', 'leftToe', 'rightToe'],
    pad: 0.15,
    k: 0.92,
    drift: 0,
    at: 1.9,
    fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 840, cx: 512, cy: 520 },
  stillAt: 1.9,
  shadow: { joints: ['pelvis', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [
    { type: 'chair', at: [0, 0, CAL.CHAIR_Z], yaw: 0, height: CAL.SEAT_Y, width: 0.46, depth: 0.44, back: 0.38 },
  ],
  keyFrames: [0.1, 1.0, 1.9, 3.0],
  qa: {
    pins: [
      { c: 'handL', when: 'always' },
      { c: 'handR', when: 'always' },
      { c: 'pelvis', when: 'always' },
    ],
    straight: [],
    allowContact: ['pelvis|chair', 'thighL|chair', 'thighR|chair', 'handL|chair', 'handR|chair'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
