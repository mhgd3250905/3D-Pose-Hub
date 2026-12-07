// h-side-lying-double-leg-lift 侧卧双腿并拢侧抬 (Side-Lying Double Leg Lift) · fitness-r14 batch 13 (Hark 第 26 批, 2026-12-06,
// sandbox draft).
// Lying on the LEFT side on the mat, propped on the left forearm (elbow under the shoulder), hips stacked, right hand on the top hip (palm placed where the
// engine's bisect touch put it, then fixed: the pelvis does not move, so the touch result is constant).
// Both legs long and pressed together (knees straight). Squeeze the side of the waist and lift BOTH legs off the mat together, about
// 15-17 cm at the ankles, hold 1 s, then lower them slowly back down (no dropping). The pelvis stays stacked (no rolling back).
// 2 reps / 8 s: rest 0.4 s, up 1.0 s, hold 1.0 s, down 1.2 s, rest 0.4 s (one side shown; the app mirrors for the other side).
// Set-up and frame of t-side-lying-straight-leg-abduction (that action is untouched): head +X, front +Z (camera side), body left = -Y
// (down). Both legs turn up together by LEG deg about the rest Z axis at their own hip (top leg stays stacked on the bottom one, same
// spacing as at rest). No solver.
import { REST, leg, rot, restToWorld, restPtW, r4 } from '../lib/ss-geo.mjs';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, REST as HUB } from './_home-armfix-r1.mjs';
const DUR = 8, TW = 36, REST_ADD = 5.5, BOT_ADD = 2, LEG = 12, DORSI = -14, KNEE = 176.5;
const P0 = [-0.45, 0.182, 0];   // +5 mm over t-side-lying-straight-leg-abduction: exercise mat on (6 mm), bottom foot/flank otherwise 7 mm into it
const hips = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], 0]] };
const WR = [0, 1.0408, 0.0059];
const W = restPtW(hips, P0, WR);
const chestPt = p => r4(W.map((x, i) => x + rot(restToWorld(hips, p.map((v, j) => v - WR[j])), [0, 0, 1], TW)[i]));
const SL = chestPt(REST.shoulder('left'));
const EY = 0.045, dy = SL[1] - EY, hz = Math.sqrt(0.2567 ** 2 - dy * dy);
const EL = r4([SL[0] + hz, EY, SL[2]]);
const p = keys([[0, 0], [0.4, 0], [1.4, 1], [2.4, 1], [3.6, 0], [4.4, 0], [5.4, 1], [6.4, 1], [7.6, 0]], DUR);
const angT = t => REST_ADD - LEG * p(t), angB = t => BOT_ADD - LEG * p(t);
// ss-geo leg is shorter than the v3 hub leg: each ankle target is put at the v3 leg reach for a KNEE-deg knee from the v3 (hub)
// rest hip, along the ss-geo hip->ankle direction (no clamping, knees ~KNEE); no foot pins
const LH = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(KNEE * Math.PI / 180));
const ext = (L, s) => { const d = L.ankle.map((a, i) => a - L.hip[i]), n = Math.hypot(...d), H = HUB.hip(s); return H.map((h, i) => h + d[i] * LH / n); };
const top = t => ext(leg('right', -1, 1, [[[0, 0, 1], angT(t)]]), 'right');
const bot = t => ext(leg('left', 6, 3, [[[0, 0, 1], angB(t)]]), 'left');
const P = build(DUR, {
  pelvis: P0,
  hips,
  chest: { waist: [[[0, 0, 1], TW]] },
  hands: {
    left: { mode: 'floor', at: [EL[0], +(EL[2] + 0.228).toFixed(4)], finger: [0.0, 1], pole: EL },
    right: { mode: 'free', frame: 'hips', palmAt: [-0.1648, 1.0377, 0.0058], finger: [0.05, -0.35, 0.94], normal: [1, 0, 0], poleUp: [-0.55, 1.15, -0.25] },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: t => r4(bot(t)), rot: [[[0, 0, 1], t => +angB(t).toFixed(4)], [[0, -1, 0], -6]], poleLow: [0.09, 0.6, 0.9] },
    right: { mode: 'free', frame: 'hips', ankle: t => r4(top(t)), rot: [[[0, 0, 1], t => +angT(t).toFixed(4)], [[0, 1, 0], -DORSI]], poleLow: [-0.09, 0.6, 0.9] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: p });
export default {
  id: 'h-side-lying-double-leg-lift', name: '侧卧双腿并拢侧抬', nameEn: 'Side-Lying Double Leg Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'hip-abductors', 'adductors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.42, 0.9], fit: ['head', 'leftPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'rightKnee', 'leftKnee', 'rightElbow'], pad: 0.13, k: 1, drift: 0, at: 1.9, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 1.9,
  shadow: { joints: ['leftPalm', 'leftElbow', 'pelvis', 'leftKnee', 'leftAnkle', 'waist'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.55, 0, 0.12], size: [2.0, 0.61, 0.006] }],
  keyFrames: [0.2, 1.0, 1.9, 3.0],
  qa: {
    pins: [{ c: 'handL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
    allowContact: ['thighL|thighR', 'footL|footR'],
  },
};
