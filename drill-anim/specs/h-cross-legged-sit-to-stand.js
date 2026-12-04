// h-cross-legged-sit-to-stand 盘腿坐到站起（不扶手）(cross-legged sit to stand, no hands) · fitness-b5 (Hark, 2026-12-04, branch
// qua/fitness-b5-hark).
// Sitting cross-legged on the mat (shins crossed in front, each foot under the opposite thigh, right shin in front), arms reaching
// forward at shoulder height the whole time (the hands never touch the floor or the legs). Lean forward, draw the crossed feet in and
// roll onto the soles (feet still crossed: right foot in front of and to the left of the left foot), move the weight over the feet
// and stand straight up with the feet crossed; then sit back down the same way: bend into the crossed squat, sit the hips back onto
// the mat and let the shins fold back into the cross-legged seat. One rep in 12 s: sit 1 s, to the crossed squat 2 s, up 2.5 s,
// stand 1 s, down 2.5 s, back to the seat 2 s, sit 1 s.
// Closed form, no in-page solver: pelvis position, pelvis pitch (forward lean of the whole trunk, rigid with the head: neck neutral),
// both ankles, foot orientations and knee poles are cosine-eased keyframes between SIT, TUCK (feet planted, hips still on the mat),
// SQUAT and STAND (and back); the feet move only between SIT and TUCK, with the hips on the mat;
// leg IK puts the knees. Arms ride in the chest frame (shoulder flexion ARM deg, elbows ~165 deg, palms down).
// Frame: +Z front, +X = body left, floor (mat top) y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { add, mul, nrm, ez, reach, lerp } from './_fb3h-body.mjs';

const DUR = 12;
// pose keys: [time, pose name]; between keys the values ease (cosine)
const KT = [[0, 'SIT'], [1, 'SIT'], [2.2, 'TUCK'], [3.4, 'SQUAT'], [5.6, 'STAND'], [6.6, 'STAND'], [8.8, 'SQUAT'], [10, 'TUCK'], [11.2, 'SIT'], [12, 'SIT']];
// planted crossed feet (TUCK, SQUAT and STAND share them: the feet do not move once planted); right foot in front and to the left
const ANKL = [-0.02, 0.084, 0.20], ANKR = [0.025, 0.084, 0.38];
const FLAT_L = [[[0, 1, 0], -12], [[1, 0, 0], 0]], FLAT_R = [[[0, 1, 0], 12], [[1, 0, 0], 0]];
export const POSE = {
  SIT: { P: [0, 0.101, 0.0], lean: 6, ankL: [-0.07, 0.088, 0.24], ankR: [0.07, 0.088, 0.36],
    footL: [[[0, 1, 0], -90], [[1, 0, 0], 70]], footR: [[[0, 1, 0], 90], [[1, 0, 0], 70]],
    poleL: [0.7, 0.85, 0.45], poleR: [-0.7, 0.85, 0.45], arm: 80 },
  TUCK: { P: [0, 0.121, -0.02], lean: 32, ankL: ANKL, ankR: ANKR, footL: FLAT_L, footR: FLAT_R,
    poleL: [0.45, 0.5, 0.8], poleR: [-0.45, 0.5, 0.8], arm: 88 },
  SQUAT: { P: [0, 0.43, 0.10], lean: 42, ankL: ANKL, ankR: ANKR, footL: FLAT_L, footR: FLAT_R,
    poleL: [0.35, 0.3, 1.0], poleR: [-0.35, 0.3, 1.0], arm: 92 },
  STAND: { P: [0, 0.945, 0.29], lean: 2, ankL: ANKL, ankR: ANKR, footL: FLAT_L, footR: FLAT_R,
    poleL: [0.12, 0.5, 1.0], poleR: [-0.12, 0.5, 1.0], arm: 80 },
};
// segment and eased progress at t
function seg(t) {
  t = ((t % DUR) + DUR) % DUR;
  for (let i = 0; i < KT.length - 1; i++) { const [ta, a] = KT[i], [tb, b] = KT[i + 1];
    if (t >= ta && t <= tb) return { a: POSE[a], b: POSE[b], s: ez((t - ta) / (tb - ta)), i }; }
  return { a: POSE.SIT, b: POSE.SIT, s: 0, i: 0 };
}
const val = (t, k) => { const { a, b, s } = seg(t); return lerp(a[k], b[k], s); };
// the feet lift a little while they move between the seat and the squat (no dragging), FLIFT at mid-move
const FLIFT = 0.08;
function ankle(t, side) {
  const { a, b, s, i } = seg(t), k = side === 'left' ? 'ankL' : 'ankR';
  const A = lerp(a[k], b[k], s), moving = (a === POSE.SIT) !== (b === POSE.SIT);
  if (moving) A[1] += FLIFT * Math.sin(Math.PI * s);
  return A;
}
// foot rotation lists blend angle by angle (both poses use the same [Y, X] list)
const footRot = side => { const k = side === 'left' ? 'footL' : 'footR';
  return [0, 1].map(j => [POSE.SIT[k][j][0], t => { const { a, b, s } = seg(t); return +(a[k][j][1] + (b[k][j][1] - a[k][j][1]) * s).toFixed(3); }]); };
// arms forward in the chest frame
const RA = reach(UA, FA, 165), D2R = Math.PI / 180;
function arm(t, side) {
  const g = sg(side), f = val(t, 'arm') * D2R, d = nrm([-g * 0.08, -Math.cos(f), Math.sin(f)]);
  const S = REST.shoulder(side), W = add(S, mul(d, RA));
  return { W, finger: d, normal: [0, -Math.sin(f), -Math.cos(f)], poleUp: add(add(S, mul(d, UA)), [g * 0.25, -0.15, 0]) };
}
const P = build(DUR, {
  pelvis: t => r4(val(t, 'P')),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +val(t, 'lean').toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'chest', relax: 0,
    wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).poleUp) }])),
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: t => r4(ankle(t, s)), rot: footRot(s),
    pole: t => r4(add(ankle(t, s), val(t, s === 'left' ? 'poleL' : 'poleR'))) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { rise: t => { const p = val(t, 'P'); return Math.max(0, Math.min(1, (p[1] - 0.155) / 0.78)); } });
export const probe = { seg, val, ankle, arm };
export default {
  id: 'h-cross-legged-sit-to-stand', name: '盘腿坐到站起（不扶手）', nameEn: 'Cross-Legged Sit to Stand (No Hands)',
  sourceBatch: 'fitness-b5',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-flexors'], side: 'both', pulseTrack: 'rise', pulseBase: 0.3 },
  camera: { dir: [0.55, 0.15, 0.83], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0, 0, 0.1] }],
  keyFrames: [0.5, 3.0, 6.0, 10.0],
  qa: { pins: [], straight: [], allowContact: ['thighL|shinL', 'thighR|shinR', 'shinL|shinR', 'thighL|thighR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
