// h-side-lying-neck-lift 侧卧颈侧屈抬头 (side-lying lateral neck lift, bodyweight) · fitness-b2 extra (Hark, 2026-12-04, branch
// qua/fitness-b2-hark).
// Lying on the left side on the mat, body in one straight line, legs long and stacked, the head resting on a rolled towel. The
// bottom arm lies forward on the mat in front of the chest, the top arm rests along the side of the body. Tip the head up toward
// the ceiling (right ear toward the right shoulder) until it is in line with the spine or a little higher, hold 2 s, then lower it
// slowly back onto the towel. Tempo 2-2-2: lift 0.5-2.5 s, hold to 4.5 s, lower to 6.5 s, rest to 7 s (one side; the other side
// is its mirror, done as a separate set).
// Closed form, no in-page solver: one fixed side-lying body (pelvis, a small trunk tilt TILT so the bottom shoulder and the bottom
// hip both rest on the mat, legs from the hips with the top leg resting on the bottom one), arms as fixed world hands. The head
// motion is V5-only (spec v5r2.head [flex, lat, rot]: lat + = right ear toward the right shoulder, neck 45 % / head 55 %): LAT0 at
// rest lays the left side of the head on the towel, LAT1 at the top is a little past neutral.
// Towel: there is no towel-roll prop in the props library, so the rolled towel is the closest existing one, the 'foamRoller' prop
// (drill-anim/page/props.js; already used as a rolled towel in rotator-cuff-B) at towel size (r TOWEL_R, length 0.36) in a
// towel colour, lying across the mat under the head.
// Frame: head +X, up +Y, body front +Z (face toward +Z), lying on the left side (body left = -Y).
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, ez, bodyX, reach } from './_fb3h-body.mjs';

const DUR = 7;
export const liftOf = t => { const x = ((t % DUR) + DUR) % DUR; return x < 0.5 ? 0 : x < 2.5 ? ez((x - 0.5) / 2) : x < 4.5 ? 1 : x < 6.5 ? 1 - ez((x - 4.5) / 2) : 0; };
export const CAL = { PY: 0.178, TILT: 9.5, LAT0: -24, LAT1: 6, TOWEL_R: 0.068, TOWEL_DX: 0.054, HANDY: 0.205,
  ARM_L: 0.43, ARM_Y: 0.042, ANK0: 0.083, ANKSTACK: 0.088, KTOP: 174 };
const HIPS = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TILT]] };
const P0 = [0, CAL.PY, 0];
const X = bodyX(P0, HIPS, []);
// top (right) arm resting along the side: rest-frame hanging arm, palm on the side of the hip / thigh
const handTop = { W: X.up([-CAL.HANDY, 0.892, 0.012]), finger: nrm(X.dirUp([-0.04, -1, 0.02])), normal: nrm(X.dirUp([1, 0, 0.05])), pole: X.up([-0.26, 1.13, -0.30]) };
// bottom (left) arm forward on the mat in front of the chest, palm down
const SL = X.shoulder('left');
const handBot = { W: [SL[0] - 0.04, CAL.ARM_Y, SL[2] + CAL.ARM_L], finger: [-0.1, 0, 1], normal: [0, -1, 0], pole: [SL[0] - 0.35, 0.02, SL[2] + 0.2] };
// legs: straight, the bottom ankle ANK0 above the mat (outer ankle on the mat), the top ankle stacked ANKSTACK above it (top leg
// resting on the bottom one); feet a little pointed, knees face front (+Z)
const footRot = [[[1, 0, 0], 18], [[0, 0, 1], CAL.TILT - 90]];
const A0 = X.low([0, 0.089, 0.0]);
// top leg: its ankle ANKSTACK above the bottom one and slid toward the feet so that leg is near straight (knee KTOP deg)
const LTOP = reach(TH, SH, CAL.KTOP), HT = X.hip('right');
const ankle = s => { const y = CAL.ANK0 + (s === 'left' ? 0 : CAL.ANKSTACK); if (s === 'left') return [A0[0], y, A0[2]];
  const dy = y - HT[1], dz = A0[2] - HT[2]; return [HT[0] - Math.sqrt(LTOP * LTOP - dy * dy - dz * dz), y, A0[2]]; };
const kneePole = s => add(mul(add(X.hip(s), ankle(s)), 0.5), [0, 0, 0.6]);
const P = build(DUR, {
  pelvis: r4(P0),
  hips: HIPS,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(handBot.W), finger: r4(nrm(handBot.finger)), normal: handBot.normal, pole: r4(handBot.pole) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: r4(handTop.W), finger: r4(handTop.finger), normal: r4(handTop.normal), pole: r4(handTop.pole) },
  },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: footRot, pole: r4(kneePole(s)) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: liftOf });
const headAt = X.up(REST.head);
export default {
  id: 'h-side-lying-neck-lift', name: '侧卧颈侧屈抬头', nameEn: 'Side-Lying Neck Lift',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [0, +(CAL.LAT0 + (CAL.LAT1 - CAL.LAT0) * liftOf(t)).toFixed(2), 0]),
    hands: { left: perFrame(DUR, () => mix({ rest: 1 })), right: perFrame(DUR, () => mix({ relax: 0.6 })) } },
  highlight: { groups: ['trapezius'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.16, k: 1.0, drift: 0, at: 3.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.5,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.2, 0, 0.17] },
    { type: 'foamRoller', r: CAL.TOWEL_R, length: 0.36, yaw: 90, colour: '#d9c7a3', at: [+(headAt[0] + CAL.TOWEL_DX).toFixed(4), CAL.TOWEL_R, +headAt[2].toFixed(4)] }],
  keyFrames: [0.2, 1.5, 3.5, 5.5],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'upperArmL|torso', 'upperArmR|torso', 'handR|thighR', 'forearmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
