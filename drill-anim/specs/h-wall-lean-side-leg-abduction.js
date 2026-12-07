// h-wall-lean-side-leg-abduction 扶墙俯身屈膝侧抬腿 (Wall-Supported Bent-Knee Side Leg Lift), bodyweight · fitness-yao (hark-sk,
// 2026-12-07, sandbox draft). Source: 刀刻特Yao BV1PJbjz1Eop (side-on to a wall, inner hand on the wall, trunk bent forward about
// 30 deg, the outer leg bent 90 deg at the knee; lower the knee in slowly, then lift it out to the side against resistance - he
// rests two books on the outer thigh; here bodyweight). Standing on the left leg (knee soft), left palm flat on the wall at the
// left side, right hand on the right hip. The right thigh hangs about vertical with the knee bent 90 deg (foot up behind); the knee
// lifts out to the side to ~45 deg and lowers back in. 2 reps per 8 s: up 1.0 s, top 0.6 s, down 1.8 s (slow), bottom 0.6 s.
// Closed form, no in-page solver: pelvis prescribed (forward lean LEAN about +X, the left hip joint over the left foot, height from
// the standing leg length at knee KNEE_L); the right leg is a rest-frame leg (ss-geo leg: hip flexion FLEX, knee KNEE_R, abduction
// about +Z) carried by the hips; right knee pole straight out from the hip-ankle line through the knee (rest frame).
// Frame: head +Y, front +Z, body left +X (h-side-leg-raise).
import { build, keys, sg, r4, REST, TH, SH, restToWorld, sub, add, mul, norm, leg } from './_home-armfix-r1.mjs';
import { reach } from './_fb3h-body.mjs';

const DUR = 8;
export const CAL = { LEAN: 30, KNEE_L: 166, FOOTL: [0.105, 0.0], ANK_Y: 0.089, HZ: -0.05, FLEX: 35, KNEE_R: 90, ABD0: 6, ABD1: 45,
  PLANTAR: 18, WX: 0.66, PALM: [0.66, 1.18, 0.24] };
export const lift = keys([[0, 0], [0.4, 0], [1.4, 1], [2.0, 1], [3.8, 0], [4.4, 0], [5.4, 1], [6.0, 1], [7.8, 0]], DUR);
const abd = t => CAL.ABD0 + (CAL.ABD1 - CAL.ABD0) * lift(t);
const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.LEAN]] };
const LEGL = reach(TH, SH, CAL.KNEE_L);
const PEL = (() => {
  const o = restToWorld(HIPS, sub(REST.hip('left'), REST.pelvis)), A = [CAL.FOOTL[0], CAL.ANK_Y, CAL.FOOTL[1]];
  const hx = A[0] - 0.012, hz = A[2] + CAL.HZ, hy = A[1] + Math.sqrt(LEGL * LEGL - (hx - A[0]) ** 2 - (hz - A[2]) ** 2);
  return r4(sub([hx, hy, hz], o));
})();
const legR = t => leg('right', CAL.FLEX, CAL.KNEE_R, [[[0, 0, 1], -abd(t)]]);
const poleR = t => { const L = legR(t), m = mul(add(L.hip, L.ankle), 0.5); return r4(add(L.knee, mul(norm(sub(L.knee, m)), 0.5))); };
const hipHand = s => ({ mode: 'free', frame: 'hips', palmAt: [sg(s) * 0.152, 1.045, 0.035], finger: [-sg(s) * 0.05, -0.35, 0.94], normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.6, 1.1, -0.35], touch: { clear: 0.0015, from: 0.0, solve: 'bisect', iters: 16 } });
const wallHand = { mode: 'free', frame: 'world', relax: 0, wrist: r4([CAL.PALM[0] - 0.031, CAL.PALM[1], CAL.PALM[2]]), finger: r4(norm([0, 1, 0.25])),
  normal: [1, 0, 0], pole: r4([0.35, 0.9, -0.2]) };
const P = build(DUR, {
  pelvis: PEL,
  hips: HIPS,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: wallHand, right: hipHand('right') },
  feet: {
    left: { mode: 'floor', at: CAL.FOOTL, heading: 4, pitch: 0 },
    right: { mode: 'free', frame: 'hips', ankle: t => r4(legR(t).ankle), rot: [[[1, 0, 0], CAL.KNEE_R - CAL.FLEX + CAL.PLANTAR], [[0, 0, 1], t => -abd(t)]], poleLow: t => poleR(t) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });
export const probe = { PEL, legR, poleR };
export default {
  id: 'h-wall-lean-side-leg-abduction', name: '扶墙俯身屈膝侧抬腿', nameEn: 'Wall-Supported Bent-Knee Side Leg Lift',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-abductors'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.55, 0.2, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 520 },
  stillAt: 1.7,
  shadow: { joints: ['leftToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'wall', at: [CAL.WX, 0, 0.1], yaw: -90, size: [1.3, 2.2, 0.12] }],
  keyFrames: [0.2, 1.7, 3.0, 4.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }], touch: [{ side: 'right', when: 'always' }], straight: [],
    allowContact: ['handR|torso', 'forearmR|torso', 'handR|thighR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-review' },
};
