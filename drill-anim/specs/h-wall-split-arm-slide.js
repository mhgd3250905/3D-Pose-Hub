// h-wall-split-arm-slide 贴墙一臂上滑一臂下压 (back-to-wall split arm slide: one palm slides up, the other presses down) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云上超人 BV1r6xo6aEGq (candidates-yao-w1 #3).
// Stand tall with the back close to a wall. One palm on the wall above the head (elbow bent about 90 deg), the other palm on the wall
// behind the hip, fingers down. Slide the upper palm up the wall until the arm is long overhead while the lower palm slides down and
// presses back into the wall, shoulders open; pause, then slowly bring both hands back. One side per set (animation: right arm up).
// Facing +Z, head up (+Y), body left = +X. Wall face at z = WZ behind the athlete (wall prop yaw 0 = face toward +Z).
// Closed form, no solver: pelvis, trunk and feet do not move; both wrists run on straight lines in the plane WZ + PALM (palm on the
// wall, palm normal -Z) from the start points to the end points, eased by slide(t); elbows bend toward lateral poles.
// Loop 6 s = 1 rep: still 0-0.5, slide 0.5-2.5, hold 2.5-3.5, return 3.5-5.5, still 5.5-6.0.
import { build, keys, r4 } from './_home-armfix-r1.mjs';

const DUR = 6;
export const CAL = { WZ: -0.17, PALM: 0.030, PY: 0.9575, PZ: 0.0,
  U0: [-0.36, 1.64], U1: [-0.2957, 1.8193], L0: [0.20, 0.95], L1: [0.2595, 0.9021] };
export const slide = keys([[0, 0], [0.5, 0], [2.5, 1], [3.5, 1], [5.5, 0]], DUR);
const WZH = () => CAL.WZ + CAL.PALM;
const lerp2 = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
const wristU = t => { const p = lerp2(CAL.U0, CAL.U1, slide(t)); return r4([p[0], p[1], WZH()]); };
const wristL = t => { const p = lerp2(CAL.L0, CAL.L1, slide(t)); return r4([p[0], p[1], WZH()]); };
const P = build(DUR, {
  pelvis: [0, CAL.PY, CAL.PZ],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: wristU, finger: [-0.22, 1, 0], normal: [0, 0, -1], pole: [-0.75, 1.30, -0.02] },
    left: { mode: 'free', frame: 'world', relax: 0, wrist: wristL, finger: [0.12, -1, 0], normal: [0, 0, -1], pole: [0.65, 1.15, -0.05] },
  },
  feet: {
    left: { mode: 'floor', at: [0.10, CAL.PZ - 0.01], heading: 6, pitch: 0 },
    right: { mode: 'floor', at: [-0.10, CAL.PZ - 0.01], heading: -6, pitch: 0 },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide });
export const probe = { wristU, wristL, slide };
export default {
  id: 'h-wall-split-arm-slide', name: '贴墙一臂上滑一臂下压', nameEn: 'Wall Split Arm Slide',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  props: [{ type: 'wall', at: [0, 0, CAL.WZ], yaw: 0, size: [1.3, 2.2, 0.1], base: '#788693' }],
  highlight: { groups: ['deltoids', 'scapular'], side: 'both', pulseTrack: 'slide', pulseBase: 0.3 },
  camera: { dir: [-0.45, 0.12, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.14, fitTimeline: true, at: 3.0 },
  frame: { mode: 'fit', width: 700, height: 900, cx: 512, cy: 520 },
  stillAt: 3.0, keyFrames: [0.25, 1.5, 3.0, 4.5],
  shadow: { joints: [], blobs: [], bands: [] },
  qa: { pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
