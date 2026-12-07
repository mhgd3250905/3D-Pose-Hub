// h-kang-squat 康式深蹲 (Kang squat, bodyweight) · fitness-r14 batch 16, lane 2 (qua, 2026-12-06, branch qua/fitness-r14-l2).
// Feet about hip-width, toes turned out a little, arms raised straight in front at shoulder height. (1) Hinge: soften the knees, push
// the hips back and tip the flat back forward until the chest is close to level (good-morning position). (2) Keeping that trunk angle
// at first, sink the hips straight down into the bottom of a squat while the chest rises to about 40 deg (r14 overlap fix 2026-12-06: was 45 deg / arm flexion 133; 40 / 128 keeps the
// belly off the thighs at the bottom, thigh beyond 50 % <= 4 mm) (the new path: hips and knees
// bend together, the trunk angle changes under control). (3) Rise back up into the hinge position. (4) Stand tall (knees >= 172 deg).
// One rep 5.0 s (still 0.3, hinge 1.0, pause 0.2, sink 1.0, bottom 0.3, back to the hinge 1.0, stand 1.0, still 0.2); 2 reps = 10 s;
// first frame = last frame.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Ankles fixed (world free feet,
// turned out HD deg, knee poles far ahead along the feet, as h-db-overhead-squat). Each phase key gives (knee angle, pelvis depth z,
// trunk lean); the pelvis height comes from _fr14q pelvisTwoLegs so both hips reach their ankles with that knee angle (no reach
// warnings by construction). Sink: the knees bend on the sink progress while the lean stays near the hinge value for the first part and
// then eases up to the squat value (trunk angle held, then lifted). Arms: straight (elbow E deg), chest frame, flexion from hanging
// PHI_* (stand 90 = front raise; hinge / squat about 135-140 so the arms point forward, roughly level at the squat bottom).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, ez } from './_fb3h-body.mjs';
import { pelvisTwoLegs, D2R } from './_fr14q.mjs';
import { armDir } from '../lib/home-anim.mjs';

const DUR = 10, REP = 5;
export const CAL = { ANK: [0.13, 0.084, 0.06], HD: 18, E: 176,
  STAND: { k: 174, z: 0.004, lean: 0, phi: 90 },
  HINGE: { k: 156, z: -0.20, lean: 76, phi: 140 },
  SQUAT: { k: 72, z: -0.20, lean: 40, phi: 128 },
  HOLD: 0.35 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// h: stand -> hinge (0..1); s: hinge -> squat (0..1)
export const hOf = t => { t = loc(t); return t < 2.5 ? seg(t, 0.3, 1.3) : 1 - seg(t, 3.8, 4.8); };
export const sOf = t => { t = loc(t); return t < 2.65 ? seg(t, 1.5, 2.5) : 1 - seg(t, 2.8, 3.8); };
const mix = (k, t) => { const h = hOf(t), s = sOf(t), A = CAL.STAND[k], B = CAL.HINGE[k], C = CAL.SQUAT[k]; return A + (B - A) * h + (C - B) * s; };
// lean: during the sink the trunk angle is held for the first HOLD of the knee bend, then eases to the squat angle
const leanOf = t => { const h = hOf(t), s = sOf(t), ls = ez(Math.max(0, (s - CAL.HOLD) / (1 - CAL.HOLD)));
  return CAL.STAND.lean + (CAL.HINGE.lean - CAL.STAND.lean) * h + (CAL.SQUAT.lean - CAL.HINGE.lean) * ls; };
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const hipsOf = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanOf(t)]] });
const pel = t => { const k = mix('k', t); return pelvisTwoLegs(hipsOf(t), ankle('right'), ankle('left'), k, k, mix('z', t), 0, 0.8); };
const AR = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.E * D2R));
function arm(t, s) {
  const phi = mix('phi', t), d = armDir(s, phi, 4), S = REST.shoulder(s);
  const W = add(S, mul(d, AR));
  const pole = add(add(S, mul(d, 0.25)), [sg(s) * 0.35, -0.05, 0]);
  return { W, finger: d, normal: [-sg(s), 0, 0], pole };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger),
  normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
const P = build(DUR, {
  pelvis: t => r4(pel(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +leanOf(t).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: t => 0.5 * hOf(t) + 0.5 * sOf(t) });
export const probe = { hOf, sOf, leanOf, pel, arm, mix };
export default {
  id: 'h-kang-squat', name: '康式深蹲', nameEn: 'Kang Squat',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'quadriceps', 'erectors'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.85, 0.15, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftWrist', 'rightWrist'], pad: 0.14, k: 1, drift: 0, at: 2.6, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.6,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 1.4, 2.65, 4.3],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['footL|floor', 'footR|floor'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
