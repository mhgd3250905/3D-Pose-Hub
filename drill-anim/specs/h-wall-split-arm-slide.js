// h-wall-split-arm-slide 贴墙一臂上滑一臂下压 (facing-the-wall split arm slide: one palm slides up, the other presses out-down) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao; r2 after the hark-sk review: facing the wall, not back to it).
// Source: B站「刀刻特Yao」云上超人 BV1r6xo6aEGq (candidates-yao-w1 #3).
// Stand facing a wall, feet about one step from it, and lean the straight body onto the wall with both palms on it. One palm starts
// beside the head (elbow bent), the other beside the chest on the other side (elbow bent). Slide the upper palm up the wall until
// the arm is straight overhead while the lower palm slides out and down until that arm is straight, pressing into the wall; pause,
// then slowly bring both hands back. One side per set (animation: right arm up).
// Facing +Z, head up (+Y), body left = +X. Wall face at z = WZ in front of the athlete (wall prop yaw 180 = face toward -Z).
// Closed form, no solver: the rest standing body (soft knees) is rotated as one rigid piece about the ankle line by LEAN deg toward
// the wall and stays there (pelvis, trunk and feet do not move); both wrists run on straight lines in the plane WZ - PALM (palm on
// the wall, palm normal +Z) from the start points to the end points, eased by slide(t). End points are placed at reach R from the
// leaned shoulders (arms straight), at angle AU (upper, from straight up, outward) and AL (lower, from straight up, outward).
// Loop 6 s = 1 rep: still 0-0.5, slide 0.5-2.5, hold 2.5-3.5, return 3.5-5.5, still 5.5-6.0.
import { build, keys, r4, rot, REST } from './_home-armfix-r1.mjs';

const DUR = 6;
// LEAN body lean toward the wall (deg); AY ankle joint height; PD pelvis drop (soft knees); WZ wall face z; PALM wrist-to-palm surface;
// R end reach shoulder-wrist (straight arm); AU/AL end angles in the wall plane; U0/L0 start wrists [x, y] (elbows bent)
export const CAL = { LEAN: 14, AY: 0.0858, PD: 0.006, WZ: 0.60, PALM: 0.031, R: 0.4846, AU: 14, AL: 128,
  U0: [-0.30, 1.56], L0: [0.38, 1.16] };
export const slide = keys([[0, 0], [0.5, 0], [2.5, 1], [3.5, 1], [5.5, 0]], DUR);
const D = Math.PI / 180;
const A = [0, CAL.AY, 0];
// rest point -> leaned world point (rotation about +X through the ankle line; + = top of the body toward +Z, the wall)
const lean = p => { const v = rot([p[0] - A[0], p[1] - CAL.PD - A[1], p[2] - REST.hip('left')[2] - A[2]], [1, 0, 0], CAL.LEAN); return [A[0] + v[0], A[1] + v[1], A[2] + v[2]]; };
const WP = () => CAL.WZ - CAL.PALM;
export const shoulderW = s => lean(REST.shoulder(s));
// straight-arm end point on the wall plane at angle a (deg from straight up, outward = away from the body midline)
const endOf = (s, a) => { const S = shoulderW(s), dz = WP() - S[2], rho = Math.sqrt(CAL.R * CAL.R - dz * dz), out = s === 'left' ? 1 : -1;
  return [S[0] + out * rho * Math.sin(a * D), S[1] + rho * Math.cos(a * D)]; };
export const U1 = endOf('right', CAL.AU), L1 = endOf('left', CAL.AL);
const lerp2 = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
const wristU = t => { const p = lerp2(CAL.U0, U1, slide(t)); return r4([p[0], p[1], WP()]); };
const wristL = t => { const p = lerp2(CAL.L0, L1, slide(t)); return r4([p[0], p[1], WP()]); };
const P = build(DUR, {
  pelvis: r4(lean(REST.pelvis)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.LEAN]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: wristU, finger: [-0.2, 1, 0], normal: [0, 0, 1], pole: [-0.80, 1.05, 0.30] },
    left: { mode: 'free', frame: 'world', relax: 0, wrist: wristL, finger: [0.75, -0.65, 0], normal: [0, 0, 1], pole: [0.80, 0.90, 0.30] },
  },
  feet: {
    left: { mode: 'floor', at: [0.10, 0], heading: 6, pitch: 0 },
    right: { mode: 'floor', at: [-0.10, 0], heading: -6, pitch: 0 },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide });
export const probe = { wristU, wristL, slide, shoulderW, U1, L1 };
export default {
  id: 'h-wall-split-arm-slide', name: '贴墙一臂上滑一臂下压', nameEn: 'Wall Split Arm Slide',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  props: [{ type: 'wall', at: [0, 0, CAL.WZ], yaw: 180, size: [1.4, 2.3, 0.1], base: '#788693' }],
  highlight: { groups: ['deltoids', 'scapular'], side: 'both', pulseTrack: 'slide', pulseBase: 0.3 },
  camera: { dir: [-0.8, 0.22, -0.6], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.14, fitTimeline: true, at: 3.0 },
  frame: { mode: 'fit', width: 700, height: 900, cx: 512, cy: 520 },
  stillAt: 3.0, keyFrames: [0.25, 1.5, 3.0, 4.5],
  shadow: { joints: [], blobs: [], bands: [] },
  qa: { pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
