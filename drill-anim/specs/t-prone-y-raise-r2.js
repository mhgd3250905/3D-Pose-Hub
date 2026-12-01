// Contact revision r2. Lower the prone body by 7.7 mm so its trunk and hands rest on the actual mat surface.
// t-prone-y-raise 俯卧 Y 字抬臂 (prone Y raise, lower trapezius) · neck-relief r1 batch 2 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-prone-y-raise.md. Completes t-prone-t-w (T and W, no Y).
// Lying face down on the mat, legs long, neck neutral. Both arms straight overhead in a Y (about 45 deg out from the head line), thumbs
// pointing up, resting on the mat. Draw the shoulder blades down and back, lift both arms off the mat, hold 2 s, lower. 2 reps per
// 8 s loop: lift 0.3-1.1 s, hold to 3.0 s, lower to 3.7 s, rest to 4.0 s.
// Body of t-prone-t-w (drill-anim/lib/neck-relief-floor-r1.mjs proneBody). Arms in the chest frame (rest coordinates: +X body left,
// +Y head, +Z front = floor side, -Z = back = ceiling). Shoulder blades move by shoulders.shift (drawn by V5 v5.scapulaShift).
import { build } from '../lib/home-anim.mjs';
import { V, win } from '../lib/flare2-r2.mjs';
import { proneBody, MAT, r4 } from '../lib/neck-relief-floor-r1.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
// arm elevation toward the ceiling (deg): -14.5 rests the hands on the mat, -7 lifts them about 8 cm (calibrated in check.mjs; the
// first draft's -10 / +5 left the hands 53 mm above the mat and lifted them to 215 mm, above shoulder height)
const DUR = 8, REP = 4, ARM = 0.4835, OPEN = 45, REST_E = -14.5, LIFT_E = -7, DEP = 0.012, RET = 0.01;
const lift = t => { const k = ((t % REP) + REP) % REP; return win(k, 0.3, 1.1) * (1 - win(k, 3.0, 3.7)); };
const SH = s => [s === 'left' ? 0.1879 : -0.1879, 1.3702, -0.0042];
const sx = s => (s === 'left' ? 1 : -1);
const shiftAt = t => [0, -DEP * lift(t), -RET * lift(t)];   // down (toward the feet) and back (toward the ceiling)
function arm(s, t) {
  const l = lift(t), S = V.add(SH(s), shiftAt(t)), a = OPEN * Math.PI / 180, e = (REST_E + (LIFT_E - REST_E) * l) * Math.PI / 180;
  const d0 = [sx(s) * Math.sin(a), Math.cos(a), 0], d = V.norm(V.add(V.mul(d0, Math.cos(e)), V.mul([0, 0, -1], Math.sin(e))));
  const up = V.norm(V.sub([0, 0, -1], V.mul(d, V.dot(d, [0, 0, -1]))));   // thumb direction (toward the ceiling)
  const n = V.mul(V.cross(d, up), sx(s));                                   // palm faces the midline
  return { wrist: V.add(S, V.mul(d, ARM)), finger: d, normal: n, pole: V.add(V.add(S, V.mul(d, 0.25)), V.mul(up, -0.3)) };
}
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(arm(s, t).wrist), finger: t => r4(arm(s, t).finger), normal: t => r4(arm(s, t).normal), poleUp: t => r4(arm(s, t).pole) });
const body = proneBody({ left: hand('left'), right: hand('right') }, { shift: t => r4(shiftAt(t)) });
body.pelvis[1] -= 0.0077;
const P = build(DUR, body, { lift });
export default {
  id: 't-prone-y-raise', name: '俯卧 Y 字抬臂', nameEn: 'Prone Y Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'trapezius'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.85, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 520, cy: 540 },
  stillAt: 2.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 2.0, 3.8],
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 160 }, { j: 'elbow.right', min: 160 }], allowContact: ['thighL|thighR', 'shinL|shinR'] },
  neckRelief: { ...STATUS, batch: 2 },
};
