// h-side-lying-elbow-push-reach 侧卧肘撑推起开臂 (side-lying elbow prop: push up and reach open) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云中掏 / 云上掏 (candidates-yao-w1 #7).
// Lying on the LEFT side, propped on the left forearm (elbow bent ~90 deg under the shoulder, forearm flat on the mat pointing forward),
// knees bent and stacked, the bottom hip on the mat. The bottom forearm presses into the mat and pushes the chest up away from it
// (the left shoulder blade slides forward / down, PUSH), while the top (right) arm first reaches forward and down past the bottom
// forearm, then sweeps up toward the ceiling and on behind in a big arc, the chest turning open with it; then everything slowly returns.
// Frame of h-open-book / t-forearm-side-plank: head +X, front +Z (camera side), body left = down (-Y). Pelvis lying flat (hips frame
// fixed), the trunk rises in two bends about the front axis: chest.body (pivot at the pelvis, BODY deg) and chest.waist (SB deg + c0);
// c0 is solved so the left elbow stays at mat height (the wrist is fixed on the mat). The push = left shoulder shifted toward the mat in the chest frame (v5.scapulaShift draws it);
// c0 then lifts the chest. Top arm: wrist direction (sin a, 0, cos a) in the chest X-Z plane, a = REACH (forward-down) -> -90 (ceiling)
// -> OPEN (behind); chest turns open about the body long axis by ROT on the way back. r2 (Hark wt-f1, 2026-12-07): the top arm is
// straight (wrist radius AR from the bone lengths at elbow ELB deg, was a fixed 0.472 m = 154 deg), and the push is bigger (left shoulder
// shift PUSH toward the mat and DEP toward the feet in the chest frame; no top-shoulder shift) so the chest visibly rises off the support arm.
// r4 (Hark wt-f5, 2026-12-07): the support shoulder no longer swings back behind the elbow in the open phase: OPEN -150 -> -115 and the
// chest turn ROT 30 -> 12 deg; the elbow pin EZ moved back 55 mm under the shoulder (upper arm near vertical all through), and the left
// shoulder shifts a further PO toward the mat with open(t) so the chest stays pushed up behind (BODYP is cancelled by c0, left at 0).
// Loop 10 s: rest 0.4, push + reach forward-down 1.4, hold 0.4, sweep up and open 2.4, hold 1.0, sweep back 2.6, release 1.2, rest 0.6.
import { build, keys } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
import { REST, leg, r4, UA, FA } from './_home-armfix-r1.mjs';
import { footRotW } from '../lib/ss-geo.mjs';
const DUR = 10;
export const CAL = { PX: -0.42, PY: 0.178, BODY: 18, SB: 16, EX: 0.03, EY: 0.048, EZ: -0.005, WY: 0.031, FAL: 0.228, PUSH: 0.05, DEP: 0.05,
  A0: 28, REACH: 38, OPEN: -115, ROT: 12, HF: 50, KF: 95, ELB: 175, BODYP: 0, PO: 0.015 };
const AR = Math.sqrt(UA ** 2 + FA ** 2 - 2 * UA * FA * Math.cos(CAL.ELB * Math.PI / 180));
const push = keys([[0, 0], [0.4, 0], [1.8, 1], [7.8, 1], [9.0, 0]], DUR);
// arm angle schedule as a 0..3 path: 0 rest, 1 reach, 2 ceiling, 3 open
const path = keys([[0, 0], [0.4, 0], [1.8, 1], [2.2, 1], [3.4, 2], [4.6, 3], [5.6, 3], [6.9, 2], [8.2, 1], [9.0, 0]], DUR);
const ang = t => { const u = path(t); return u <= 1 ? CAL.A0 + (CAL.REACH - CAL.A0) * u : u <= 2 ? CAL.REACH + (-90 - CAL.REACH) * (u - 1) : -90 + (CAL.OPEN + 90) * (u - 2); };
const open = t => Math.max(0, Math.min(1, (path(t) - 1.6) / 1.4));
const hips = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], 0]] };
const FL = leg('left', CAL.HF, CAL.KF), FR = leg('right', CAL.HF, CAL.KF, [[[0, 1, 0], 4]]);
const poleOf = (H, A, K) => { const m = A.map((x, i) => (x + H[i]) / 2); return r4(K.map((x, i) => x + 2 * (x - m[i]))); };
const FROT = [[[1, 0, 0], CAL.HF - CAL.KF + 10]];
const SR = REST.shoulder('right');
const dR = t => { const a = ang(t) * Math.PI / 180; return [Math.sin(a), 0, Math.cos(a)]; };
const nR = t => { const a = ang(t) * Math.PI / 180; return [Math.cos(a), 0, -Math.sin(a)]; };
const P = build(DUR, {
  pelvis: [CAL.PX, CAL.PY, 0],
  hips,
  chest: { body: [[[0, 0, 1], t => +(CAL.BODY + CAL.BODYP * push(t)).toFixed(4)]], waist: [[[0, 0, 1], CAL.SB], [[1, 0, 0], t => +(-CAL.ROT * open(t)).toFixed(4)]] },
  shoulders: { left: t => r4([CAL.PUSH * push(t) + CAL.PO * open(t), -CAL.DEP * push(t), 0.012 * push(t)]), right: [0, 0, 0] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [CAL.EX, CAL.WY, CAL.EZ + CAL.FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: t => r4([CAL.EX - 0.05 * push(t), -0.6, -0.4]) },
    right: { mode: 'free', frame: 'chest', wrist: t => { const d = dR(t); return r4(SR.map((x, k) => x + d[k] * AR)); },
      finger: t => r4(dR(t)), normal: t => r4(nR(t)), poleUp: [-0.2, 1.8, -0.1] },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: FL.ankle, rot: footRotW(hips, FROT), poleLow: poleOf(FL.hip, FL.ankle, FL.knee) },
    right: { mode: 'free', frame: 'hips', ankle: FR.ankle, rot: footRotW(hips, [[[0, 1, 0], 4], ...FROT]), poleLow: poleOf(FR.hip, FR.ankle, FR.knee) },
  },
  constraints: [{ type: 'mid', limb: 'leftArm', at: [CAL.EX, CAL.EY, CAL.EZ], axes: [0, 1, 0], weight: 1 }],
  solve: { vars: ['c0'], reg: { c0: 0.001 }, iters: 80 },
}, { push, reach: t => Math.min(1, path(t)), open });
export const probe = { ang, path, open, push };
export default {
  id: 'h-side-lying-elbow-push-reach', name: '侧卧肘撑推起开臂', nameEn: 'Side-Lying Elbow Push and Reach',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  highlight: { groups: ['scapular', 'obliques'], side: 'both', pulseTrack: 'push', pulseBase: 0.3 },
  camera: { dir: [0.3, 0.75, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'rightKnee', 'leftKnee', 'rightElbow', 'leftElbow'], pad: 0.13, k: 0.9, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 530 },
  stillAt: 5.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.30, 0, 0.12], size: [1.6, 0.61, 0.006] }],
  keyFrames: [0.2, 2.0, 5.0, 6.9],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }], allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'kneeL|kneeR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
