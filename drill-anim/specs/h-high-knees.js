// h-high-knees 原地高抬腿跑 (high knees) · fitness-r14 batch 2 (qua, 2026-12-06, branch qua/fitness-r14).
// Quick run on the spot: land on the balls of the feet and drive each knee up to hip height (thigh about level), arms pumping with the
// elbows bent; trunk tall. Right knee first (startingSide right). Differs from h-march-in-place (walking pace, knee below hip, one foot
// always down): running rhythm, knee to hip height, a brief float at each change of feet.
// One pair (right knee + left knee) = 1.0 s, 5 pairs = 5 s; periodic, the loop closes.
// Closed form (drill-anim/specs/_fr14q2-run.mjs runCycle): stance 0-0.40 of each leg's cycle on the ball of the foot, swing peak at
// 0.65 (thigh FLEX deg above straight down = about level, knee flexed KF deg = shin hanging under the knee).
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { r4 } from './_fr14q2.mjs';
import { runCycle } from './_fr14q2-run.mjs';

const PER = 1.0, N = 5, DUR = PER * N;
export const CAL = { PER, ST: 0.40, FX: 0.10, ZB: 0.14, PITCH: [16, 8, 26], KNEE_MID: 156, BOB: 0.015, SWAY: 0.012, LEAN: 1,
  FLEX: 88, KF: 96, PEAK: 0.65, PITCH_PEAK: 28, ARM: [34, 8], ELB: 92, PSI: 6, ETW: 82 };
const R = runCycle(CAL);
const P = build(DUR, {
  pelvis: t => r4(R.pelvisOf(t)),
  hips: R.hips,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: R.hands, feet: R.feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { knee: R.lift });
export const windows = R.windows(DUR);
export const probe = { R, windows };
export default {
  id: 'h-high-knees', name: '原地高抬腿跑', nameEn: 'High Knees',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-flexors', 'quadriceps', 'calves'], side: 'both', pulseTrack: 'knee', pulseBase: 0.3 },
  camera: { dir: [0.75, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 0.65, fitTimeline: true },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 520 },
  stillAt: 0.65,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.15, 0.45, 0.65, 0.9],
  qa: { pins: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
