// h-prone-neck-extension 俯卧抬头颈后伸 (prone neck extension, deep neck extensor endurance) · fitness-b2 (Hark, 2026-12-04,
// branch qua/fitness-b2-hark).
// Lying face down on the mat, legs long, arms long by the sides with the palms down, forehead resting just above the mat.
// Tuck the chin slightly (a small nod, as if making a double chin), then lift the head straight off the mat by extending the neck,
// gaze stays on the mat just ahead (no looking up at the wall); hold, then lower the head back. The chest stays on the mat.
// Tempo 2-2-2 + 1 s rest: lift 0.5-2.5 s, hold to 4.5 s, lower to 6.5 s, rest to 7.0 s.
// Body: t-prone-t-w / t-prone-y-raise prone pose (drill-anim/lib/neck-relief-floor-r1.mjs proneBody, unchanged) with floor hands
// by the hips. Head motion is V5-only (spec v5r2.head 5-number rows [flex, lat, rot, neckFlex, headFlex], v5r2-ext.js as in
// neck-relief-r1): negative neckFlex extends the neck (lifts the face off the mat), positive headFlex nods the chin in.
// Calibrated in the sandbox (tools/fitness-b2-hark/check.mjs, V5 head skin lowest point above the mat top): see NECK0 / LIFT below.
// Frame: head +X, face down (-Y), body left -Z.
import { build } from '../lib/home-anim.mjs';
import { perFrame, win } from '../lib/flare2-r2.mjs';
import { proneBody, MAT, r4 } from '../lib/neck-relief-floor-r1.mjs';
// NECK0: at 0 deg the V5 forehead floats 66 mm above the mat (sandbox sweep 2026-12-04: about -2.9 mm per degree of neck flexion,
// +11.5 mm per -5 deg of extension), so at rest the neck flexes 15 deg and the forehead rests just above the mat; LIFT = -20 deg of
// extension raises the head about 6 cm; NOD = 6 deg chin tuck keeps the gaze on the mat.
const DUR = 7, NECK0 = 15, LIFT = -20, NOD = 6, PELVIS_DROP = 0.007;
const nodW = t => win(t, 0.3, 1.0) * (1 - win(t, 5.8, 6.6));
const liftW = t => win(t, 0.5, 2.5) * (1 - win(t, 4.5, 6.5));
const rowAt = t => [0, 0, 0, NECK0 + LIFT * liftW(t), NOD * nodW(t)];
const floorHand = z => ({ mode: 'floor', at: [-0.50, z], finger: [-1, Math.sign(z) * 0.08], poleUp: [0.0, 1.0, 0.0] });
// proneBody pelvis lowered 7 mm: the V5 chest / belly sat 8-9 mm above the mat in the sweep (feet are hips-relative, they follow)
const body = proneBody({ right: floorHand(0.23), left: floorHand(-0.23) });
body.pelvis = [body.pelvis[0], +(body.pelvis[1] - PELVIS_DROP).toFixed(4), body.pelvis[2]];
const P = build(DUR, body, { stretch: liftW });
export default {
  id: 'h-prone-neck-extension', name: '俯卧抬头颈后伸', nameEn: 'Prone Neck Extension',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))) },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  // low side view from the body's right, framed toward the head end so the small lift reads
  camera: { dir: [0.25, 0.22, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 0.8, drift: 0, at: 3.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.5,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 1.5, 3.5, 5.5],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [], allowContact: ['thighL|thighR', 'shinL|shinR', 'upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
