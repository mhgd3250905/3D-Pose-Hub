// t-supine-head-rotation 仰卧缓慢转头 (supine slow head rotation) · neck-relief r1 batch 2 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-supine-head-rotation.md.
// Lying on the back, knees bent, feet flat, arms long by the sides; the head rests on the mat and slowly turns to look toward one
// shoulder (about 40 deg), stays, comes back to the middle, then the other side. The neck carries no weight, so this suits a
// sore, recently cramped neck. One 16 s loop: right 0.5-3.0 s, stay to 5.0 s, back to 7.5 s; left 8.5-11.0 s, stay to 13.0 s, back to
// 15.5 s. Head motion is V5-only (spec v5r2.head 5-number rows, tools/neck-relief-r1/v5/v5r2-ext.js). Calibrated 2026-12-01 on the
// V5 body in this supine pose: the head rests on the mat at NECK0 = -7.5 deg neck extension (no pillow; a straight neck floats it
// 30.6 mm up), and turning by r deg needs K * r^2 more extension (K = 0.00083) to keep the back of the head on the mat.
// Frame: head -X, face up (+Y), body left -Z.
import { build } from '../lib/home-anim.mjs';
import { perFrame, win } from '../lib/flare2-r2.mjs';
import { supineBody, supineQa, MAT } from '../lib/neck-relief-floor-r1.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 16, ROT = 40, NECK0 = -7.5, K = 0.00083;
const sideW = (t0, t) => win(t, t0, t0 + 2.5) * (1 - win(t, t0 + 4.5, t0 + 7.0));
// rot + = face turns to the body's left; right first
const turn = t => { const u = ((t % DUR) + DUR) % DUR; return -sideW(0.5, u) + sideW(8.5, u); };
const rowAt = t => { const r = ROT * turn(t); return [0, 0, r, NECK0 - K * r * r, 0]; };
const P = build(DUR, supineBody(), { stretch: t => Math.abs(turn(t)) });
export default {
  id: 't-supine-head-rotation', name: '仰卧缓慢转头', nameEn: 'Supine Slow Head Rotation',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))) },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  // high view from the head end so the face turning reads
  camera: { dir: [-0.35, 0.9, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 4.0,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 4.0, 12.0],
  qa: supineQa,
  neckRelief: { ...STATUS, batch: 2 },
};
