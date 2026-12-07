// h-quadruped-rainbow 四足直腿画彩虹 (quadruped straight-leg rainbow) · fitness-r14 batch 12 (qua line 2, 2026-12-06, branch qua/fitness-r14-l2).
// Hands-and-knees on the mat (hands under the shoulders, arms locked, left knee and left toes on the mat); the working (right) leg is
// straight back with the toe tip on the mat behind the middle of the body; it sweeps sideways on an arc round the hip, up to hip height at
// the top of the arc (never above it), and down to a toe tap out to the same side, then traces the same arc back to the middle. The pelvis
// does not roll, the hands and the kneeling knee never move. One side shown (right leg); the app mirrors. 2 reps x 4.0 s = 8 s:
// 0.3 toe behind the middle, 1.5 arc out, 0.4 toe tap out to the side, 1.5 arc back, 0.3 toe behind the middle.
// Body = the quadruped of w-bird-dog-gc1 / h-bird-dog-crunch at rest (head +X, face down, body right = +Z; pelvis, 7.778 deg pitch, hands
// planted at +-0.19, kneeling left ankle and pole copied; no solver), pelvis y set to the hub's constrained value (no trunk-limit warning).
// The right foot is a world 'free' foot: rest vector d0 = straight leg (knee CAL.KNEE) DOWN deg below the hip line, straight back, toe tip
// on the mat; ankle = HIP + Ry(yaw) * Rz(-raise) * d0 (the leg keeps its length); the foot orientation and the knee pole get the same two
// rotations. Yaw runs from YAW0 (ankle behind the body's midline z = ZM, not past the kneeling leg) to YAW1 (out to the same side);
// raise = DOWN * sin(pi * s) puts the ankle at hip height at the top of the arc. The mat is widened toward the working side so the
// side toe tap lands on it.
import { build } from '../lib/home-anim.mjs';
import { r4 } from '../lib/ss-geo.mjs';
const DUR = 8, REP = 4, ZM = -0.0041;
// HIP = hub right hip joint (metrics-only probe), LEG = hip->ankle for a CAL.KNEE knee (armfix thigh 0.41, shin 0.417)
export const CAL = { HIP: [-0.503, 0.443, 0.077], KNEE: 176, DOWN: 14.4, YAW1: 40, TOP: 0 };
const D2R = Math.PI / 180, TH = 0.41, SH = 0.417;
const LEG = Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos((180 - CAL.KNEE) * D2R));
const YAW0 = -Math.asin((CAL.HIP[2] - ZM) / (LEG * Math.cos(CAL.DOWN * D2R))) / D2R;   // ankle behind the middle of the body (z = ZM)
const ez = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
// s: 0 = toe behind the middle, 1 = toe out to the side
export const sOf = t => { const u = ((t % REP) + REP) % REP; return u < 0.3 ? 0 : u < 1.8 ? ez((u - 0.3) / 1.5) : u < 2.2 ? 1 : u < 3.7 ? 1 - ez((u - 2.2) / 1.5) : 0; };
const yawOf = t => YAW0 + (CAL.YAW1 - YAW0) * sOf(t);
const raiseOf = t => (CAL.DOWN - CAL.TOP) * Math.sin(Math.PI * sOf(t));
const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const d0 = [-LEG * Math.cos(CAL.DOWN * D2R), -LEG * Math.sin(CAL.DOWN * D2R), 0];
const POLE0 = [-0.88 - CAL.HIP[0], -0.45 - CAL.HIP[1], 0];   // w-bird-dog-gc1 extended-leg pole (kneecap toward the floor)
const fromHip = (v, t) => { const r = rotY(rotZ(v, -raiseOf(t) * D2R), yawOf(t) * D2R); return r4([CAL.HIP[0] + r[0], CAL.HIP[1] + r[1], CAL.HIP[2] + r[2]]); };
export const ankleAt = t => fromHip(d0, t);
// quadruped of w-bird-dog-gc1 / h-bird-dog-crunch at rest (pelvis, pitch 7.778, hands planted at +-0.19, kneeling ankle, no solver)
const P0 = [-0.4554, 0.4453, -0.0041], AN0L = [-0.868, 0.238, 2 * ZM - 0.077], PO0L = [-0.159, -0.512, 2 * ZM - 0.077];
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const P = build(DUR, {
  pelvis: P0,
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 7.778]] },
  chest: { waist: [[[0, 0, 1], 0.02]] },
  hands: { left: floorHand(-0.19), right: floorHand(0.19) },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: AN0L, rot: [[[1, 0, 0], 62], [[0, 1, 0], 90]], pole: PO0L },
    right: { mode: 'free', frame: 'world', ankle: t => ankleAt(t),
      rot: [[[1, 0, 0], 92 - CAL.DOWN], [[0, 1, 0], 90], [[0, 0, 1], t => +(-raiseOf(t)).toFixed(3)], [[0, 1, 0], t => +yawOf(t).toFixed(3)]],
      pole: t => fromHip(POLE0, t) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sweep: sOf });
export const probe = { sOf, ankleAt, YAW0, LEG };
export default {
  id: 'h-quadruped-rainbow', name: '四足直腿画彩虹', nameEn: 'Quadruped Straight-Leg Rainbow',
  sourceBatch: 'fitness-r14',
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hip-abductors'], side: 'right', pulseTrack: 'sweep', pulseBase: 0.3 },
  camera: { dir: [-0.7, 0.55, 0.75], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightAnkle'], pad: 0.12, k: 1, drift: 0, at: 1.05, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 545 },
  keyFrames: [0.1, 1.05, 2.0, 3.0],
  stillAt: 1.05,
  props: [{ type: 'mat', at: [-0.52, 0, 0.17], size: [1.83, 1.06, 0.006] }],   // widened to the right so the side toe tap stays on the mat
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }], jointPins: [{ j: 'leftKnee' }],
    straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'knee.right', min: 172 }], allowContact: ['thighL|shinL'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
