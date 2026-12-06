// h-two-chair-bridge-leg-lift 双椅仰卧挺身单腿上抬 (two-chair bridge with alternating straight-leg lifts) · fitness-r14 第二路
// (Hark hark-r41b, 2026-12-06, branch hark/fitness-r14-l2). Source: B站「刀刻特Yao」云上铁板 (candidates-r14-yao #3).
// Two chairs about one body length apart. The shoulder blades / upper back lie across the seat of chair A (backless, so no backrest
// behind the head), both heels rest on the front of chair B's seat, hips up so shoulders, hips and ankles make one straight line.
// Keeping that line, one straight leg rises ~30 cm at the ankle (2 s), pauses 1 s, comes back down to the seat (2 s); then the
// other leg. Hands rest on the front of the hips, elbows out to the sides. Body pinned: pelvis, trunk and head do not move at all
// (hips do not sag while a leg is up), the supporting heel never slides.
// Supine, head toward -X, face up (+Y), body left = -Z (hips basis up [-1,0,0], front [0,1,0], as h-chair-straight-leg-bridge).
// Closed form, no solver: legs in the hips (rest) frame from _home-armfix-r1 leg(): knee KB deg short of straight; a lift = extra
// hip flexion LIFT deg (ankle rises ~0.30 m); the foot is carried by the hips with a world rotation about Z (plantar flexion PF,
// plus the lift). Hands: palms on the front of the hips (hips frame palmAt), elbow poles out and back.
// Loop 11 s: 0.3 still, right up 2.0, pause 1.0, down 2.0, 0.2 still, left up 2.0, pause 1.0, down 2.0, 0.5 still.
import { build, keys, leg, sg, r4 } from './_home-armfix-r1.mjs';

const DUR = 11;
export const CAL = { Y: 0.5525, ALPHA: -1.24, H: 0.45, XA: -0.36, XB: 1.04, KB: 4, LIFT: 22, PF: 25 };
const KR = [[0, 0], [0.3, 0], [2.3, 1], [3.3, 1], [5.3, 0]], KL = [[0, 0], [5.5, 0], [7.5, 1], [8.5, 1], [10.5, 0]];
export const liftR = keys(KR, DUR), liftL = keys(KL, DUR);
const lift = { left: liftL, right: liftR };
const ank = (s, u) => r4(leg(s, CAL.KB / 2 + CAL.LIFT * u, CAL.KB).ankle);
const foot = s => ({ mode: 'free', frame: 'hips', ankle: t => ank(s, lift[s](t)),
  rot: [[[0, 0, 1], t => +(CAL.LIFT * lift[s](t) - CAL.PF).toFixed(4)]] });
const hand = s => ({ mode: 'free', frame: 'hips', palmAt: [sg(s) * 0.135, 0.925, 0.118], finger: [-sg(s) * 0.25, -0.97, 0.05],
  normal: [0, 0.1, -1], poleLow: [sg(s) * 0.55, 1.05, -0.2] });
const P = build(DUR, {
  pelvis: [0, CAL.Y, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], CAL.ALPHA]] },
  chest: { waist: [] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { liftR, liftL, lift: t => Math.max(liftR(t), liftL(t)) });
export const probe = { ank, liftR, liftL };
export default {
  id: 'h-two-chair-bridge-leg-lift', name: '双椅仰卧挺身单腿上抬', nameEn: 'Two-Chair Bridge with Single-Leg Lift',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings'], side: 'both', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [0.12, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.16, k: 1, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 700, cx: 512, cy: 540 },
  stillAt: 2.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    { type: 'chair', at: [CAL.XA, 0, 0], yaw: 90, height: CAL.H, width: 0.44, depth: 0.42, back: 0 },
    { type: 'chair', at: [CAL.XB, 0, 0], yaw: -90, height: CAL.H, width: 0.44, depth: 0.42 },
  ],
  keyFrames: [0.15, 2.8, 5.4, 8.0],
  qa: { pins: [{ c: 'footR', when: 'params.liftR<0.001' }, { c: 'footL', when: 'params.liftL<0.001' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
