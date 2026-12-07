// h-band-overhead-pull-apart 弹力带过头拉开 (overhead band pull-apart) · fitness-b8 (Hark, 2026-12-04, branch qua/fitness-b8-hark).
// Standing tall, feet hip-width, a light resistance band held in both fists overhead (overhand, palms forward), hands a little wider
// than the shoulders, arms long (soft elbows), no anchor: the band is held by the hands only. 1) Keeping the arms long and the ribs
// down, pull the band apart and lower the arms out to the sides until the hands are about head height and the arms make a wide
// T (band behind the head); 2) hold 0.5 s; 3) return slowly overhead. Trunk upright (no arching), head and neck neutral.
// 2 reps in 10 s: 0.5 s still, 1.5 s down, 0.5 s hold, 1.8 s up, 0.7 s still per 5 s rep.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver; pelvis, trunk, head and feet
// still. Arm, in rest (= chest) coordinates, from the pull progress p (0..1): upper arm direction = elevation AL (AL0 overhead ->
// AL1 at head height) in a vertical plane turned BETA deg behind the frontal plane (so the band passes behind the head); the forearm
// tips ELB_BEND deg toward the palm (front), soft elbow; palm normal = forward, made perpendicular to the forearm; finger axis =
// forearm. Hand frame as h-db-upright-row (fitness-b7). V5 hands: v5.grip right + v5.grip2 left (the fitness-b5..b7 fist channel,
// no dumbbell); the band is one `band` prop from fist channel to fist channel.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, AL0: 158, AL1: 106, BETA0: 12, BETA1: 25, ELB_BEND: 8, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
export const pOf = t => { t = ((t % REP) + REP) % REP; return t < 2.25 ? seg(t, 0.5, 2.0) : 1 - seg(t, 2.5, 4.3); };
const D2R = Math.PI / 180;
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), p = pOf(t), al = (CAL.AL0 + (CAL.AL1 - CAL.AL0) * p) * D2R, be = (CAL.BETA0 + (CAL.BETA1 - CAL.BETA0) * p) * D2R;
  const a = [g * Math.sin(al) * Math.cos(be), -Math.cos(al), -Math.sin(al) * Math.sin(be)];
  const fwd0 = [0, 0, 1], fwd = nrm(sub(fwd0, mul(a, dot(fwd0, a))));
  const F = nrm(add(a, mul(fwd, Math.tan(CAL.ELB_BEND * D2R))));
  const n = nrm(sub(fwd0, mul(F, dot(fwd0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(fwd, -0.3));                                // elbow points back (away from the palm side)
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { pull: pOf });
export const probe = { pOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const FIST = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, 0] });
export default {
  id: 'h-band-overhead-pull-apart', name: '弹力带过头拉开', nameEn: 'Overhead Band Pull-Apart',
  sourceBatch: 'fitness-b8',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'deltoids'], side: 'both', pulseTrack: 'pull', pulseBase: 0.35 },
  camera: { dir: [-0.42, 0.12, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'band', from: FIST('left'), to: FIST('right'), r: 0.008, sag: 0, colour: '#b5523f' }],
  keyFrames: [0.3, 1.25, 2.2, 3.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
