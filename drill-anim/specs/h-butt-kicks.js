// h-butt-kicks 后踢腿跑 (butt kicks) · fitness-r14 batch 2 (qua, 2026-12-06, branch qua/fitness-r14).
// Easy jog on the spot: land softly on the balls of the feet, and each swinging leg folds back so the heel flicks up toward the butt
// while the thigh stays pointing down; trunk upright, arms pumping naturally with the elbows bent. Right foot first (startingSide right).
// One pair (right kick + left kick) = 1.0 s, 5 pairs = 5 s; t = 0 = 5 s (the cycle is periodic, the loop closes).
// Closed form (drill-anim/specs/_fr14q2-run.mjs runCycle): stance 0-0.40 of each leg's cycle on the ball of the foot, swing peak at 0.70
// (thigh FLEX deg forward of straight down, knee flexed KF deg = heel up behind), brief float at each change of feet.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { r4 } from './_fr14q2.mjs';
import { runCycle } from './_fr14q2-run.mjs';

const PER = 1.0, N = 5, DUR = PER * N;
export const CAL = { PER, ST: 0.40, FX: 0.10, ZB: 0.14, PITCH: [16, 7, 26], KNEE_MID: 156, BOB: 0.012, SWAY: 0.012, LEAN: 3,
  FLEX: -4, KF: 140, PEAK: 0.70, PITCH_PEAK: 120, ARM: [24, 6], ELB: 96, PSI: 6, ETW: 82 };
const R = runCycle(CAL);
const P = build(DUR, {
  pelvis: t => r4(R.pelvisOf(t)),
  hips: R.hips,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: R.hands, feet: R.feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { kick: R.lift });
export const windows = R.windows(DUR);
export const probe = { R, windows };
export default {
  id: 'h-butt-kicks', name: '后踢腿跑', nameEn: 'Butt Kicks',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'calves', 'quadriceps'], side: 'both', pulseTrack: 'kick', pulseBase: 0.3 },
  camera: { dir: [-0.9, 0.12, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 0.7, fitTimeline: true },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 520 },
  stillAt: 0.7,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 0.45, 0.7, 0.9],
  qa: { pins: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
