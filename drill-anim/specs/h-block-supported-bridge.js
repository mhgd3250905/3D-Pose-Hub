// h-block-supported-bridge 瑜伽砖骶骨支撑桥 (supported bridge on a yoga block) · fitness-b8 (Hark, 2026-12-04, branch qua/fitness-b8-hark).
// Lying on the back on a mat, knees bent, feet flat hip-width, arms long on the mat ~20 deg out, palms down. The hips are lifted and
// rest on a yoga block (lowest setting, ~10 cm) placed across the body under the sacrum (the flat bone at the back of the pelvis,
// not the lower back); the shoulders, the back of the head and both feet stay on the mat, the neck long, and the body relaxes onto
// the block. Held still for the whole clip (a hold; the 8 s loop is one still pose, so the first and last frames are the same).
// Closed form, no in-page solver; body set-up from t-bridge-leg-up-rotate (fitness-b3-hark, drill-anim/specs/_fb3h-body.mjs mirrors
// engine body()): the upper-back contact S0 (a rest point on the back at shoulder-blade height) stays on its lying mat point C; the
// pelvis tilts BR deg (hips rot about world Z) and the chest CHEST deg, the pelvis position follows from the contact; both feet are
// hub floor feet (flat, pinned); arms = the approved supine floor arms (drill-anim/lib/neck-relief-floor-r1.mjs supineBody, palms
// moved HAND_X along the mat so the arms lie long, elbows ~straight); head: v5r2 chin-in flexion = chest tilt, so the back of the head stays on the mat.
// The block is a QA-measured box (props mat + block:true, as t-tuck-lsit-hold) standing on the mat top, its top face at BLK_H, centred
// under the rest sacrum point SAC (BLK_DX along the body).
// Frame (supine): head -X, face up +Y, body left -Z, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { supineBody, MAT } from '../lib/neck-relief-floor-r1.mjs';
import { add, sub, bodyX } from './_fb3h-body.mjs';

export const DUR = 8;
export const CAL = { BR: 29, CHEST: 9.5, S0: [0, 1.31, -0.105], FX: 0.52, FZ: 0.11, HEAD: 2.1, HEAD0: -6, CDROP: 0.008,
  SAC: [0, 0.9, -0.105], BLK: [0.152, 0.229, 0.102], BLK_DX: 0.02, HAND_X: 0.05 };
const P0 = [0, 0.122, 0];
const B0 = supineBody();
const C = add([0, -CAL.CDROP, 0], add(P0, bodyX(P0, { up: [-1, 0, 0], front: [0, 1, 0], rot: [] }).up(CAL.S0).map((x, i) => x - P0[i])));
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], CAL.BR]] }, waist = [[[0, 0, 1], CAL.CHEST - CAL.BR]];
const P = add(sub(C, bodyX([0, 0, 0], hips, waist).up(CAL.S0)), [0, 0, 0]);
export const X = bodyX(P, hips, waist);
export const SACW = X.low(CAL.SAC);                                   // sacrum point, world
const foot = s => ({ mode: 'floor', at: [CAL.FX, (s === 'left' ? -1 : 1) * CAL.FZ], heading: 90, pitch: 0 });
const B = build(DUR, {
  pelvis: r4(P), hips, chest: { waist },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { ...B0.hands[s], at: [CAL.HAND_X, B0.hands[s].at[1]] }])),
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {});
export const probe = { P, C, SACW };
export default {
  id: 'h-block-supported-bridge', name: '瑜伽砖骶骨支撑桥', nameEn: 'Block-Supported Bridge',
  sourceBatch: 'fitness-b8',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: B.tracks },
  pose: { base: B.base, deltas: B.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, () => [+(CAL.HEAD0 + CAL.HEAD * CAL.CHEST).toFixed(2), 0, 0]) },
  highlight: { groups: ['glute-max', 'hip-flexors'], side: 'both', pulseBase: 0.35 },
  camera: { dir: [0.45, 0.6, 0.8], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'], pad: 0.13, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0.05, 0, 0] },
    { type: 'mat', block: true, at: r4([SACW[0] + CAL.BLK_DX, CAL.BLK[2], 0]), size: CAL.BLK, colour: '#6f8f86', edgeColour: '#7d9c93' }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [],
    allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
