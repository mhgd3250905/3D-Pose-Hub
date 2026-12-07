// h-prone-bench-head-lift 俯卧凳沿悬头抬头 (Prone Bench Head Lift), bodyweight · fitness-yao (hark-sk, 2026-12-07, sandbox draft).
// Source: 刀刻特Yao BV1s1ZLY6EoL (lying face down on the edge of a sofa, head out over the edge: let the head sink slowly, then lift it
// back up until it is in line with the back). Here: lying face down along a flat bench, the top of the chest at the bench's front
// edge so the neck and head are free; legs long on the bench, toes pointed; both arms hang down beside the front of the bench,
// elbows soft, fingertips just above the floor. The head sinks slowly toward the chest (chin in, 2.0 s), stops a moment, then lifts
// back up to one line with the back (1.0 s) and stops there briefly. 2 reps per 8 s loop.
// Body = drill-anim/lib/neck-relief-floor-r1.mjs proneBody (t-prone-t-w pelvis / hips / waist / feet; head +X, face down, body left
// -Z), lifted onto the bench top. Head motion is V5-only (spec v5r2.head [flex, lat, rot], tools/neck-relief-r1/v5/v5r2-ext.js;
// flex + = chin toward the chest, split neck 45 % / head 55 %): FLEX0 at the top (in line with the back), FLEX1 at the bottom.
import { build, keys, r4 } from './_home-armfix-r1.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { proneBody } from '../lib/neck-relief-floor-r1.mjs';
import { bodyX, add, nrm } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
export const CAL = { BH: 0.44, EDGE: 0.0, BL: 1.2, FLEX0: 0, FLEX1: 45, WRIST: [0.05, 0.19, 0.215], FING: [0.55, -1, 0.05], ANK_UP: 0.003 };
// 0 = head in line with the back, 1 = head sunk; top hold 0-0.4, sink 0.4-2.4, bottom stop 2.4-2.8, lift 2.8-3.8, top 3.8-4.0
export const sink = keys([[0, 0], [0.4, 0], [2.4, 1], [2.8, 1], [3.8, 0]], REP);
const DY = CAL.BH - 0.006;                                  // proneBody lies on a 6 mm mat; here on the bench pad
const body = proneBody({});
for (const sd of ['left', 'right']) body.feet[sd] = { ...body.feet[sd], ankle: r4([body.feet[sd].ankle[0], body.feet[sd].ankle[1] + CAL.ANK_UP, body.feet[sd].ankle[2]]) };
body.pelvis = r4([body.pelvis[0], body.pelvis[1] + DY, body.pelvis[2]]);
const X = bodyX(body.pelvis, body.hips, body.chest.waist.map(([ax, d]) => [ax, d]));
const zs = side => side === 'left' ? -1 : 1;
function hand(side) {
  const S = X.shoulder(side), z = zs(side);
  const W = [CAL.WRIST[0], CAL.WRIST[1], z * CAL.WRIST[2]];
  return { mode: 'free', frame: 'world', relax: 0, wrist: r4(W), finger: r4(nrm([CAL.FING[0], CAL.FING[1], z * CAL.FING[2]])),
    normal: r4([0, 0, -z]), pole: r4(add(S, [-0.35, -0.15, z * 0.25])) };
}
body.hands = { left: hand('left'), right: hand('right') };
// feet as proneBody (t-prone-t-w), with the rest-frame ankle target raised ANK_UP = 3 mm toward the hip (2026-12-07 r2): the t-prone-t-w
// target sat 2-3 mm beyond the real leg length, so every frame carried the hub's 'ankle limited to leg length' note. At +3 mm the legs
// stay long (knee 177.7 deg), thighs +2.7 mm / shins +0.5 mm over the bench, and the solver reports 0 notes on all 240 frames
// (+2 mm still noted; +4 mm bent the knee to 173.9 deg; +12 mm, as in h-prone-y-back-extension-hold, bent it to 163 deg)
const P = build(DUR, body, { sink });
export const probe = { X, body, DY };
export default {
  id: 'h-prone-bench-head-lift', name: '俯卧凳沿悬头抬头', nameEn: 'Prone Bench Head Lift',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(CAL.FLEX0 + (CAL.FLEX1 - CAL.FLEX0) * sink(t)).toFixed(2), 0, 0]) },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'sink', pulseBase: 0.3 },
  // low three-quarter side view from the body's right so the head sinking below the bench edge reads
  camera: { dir: [0.45, 0.2, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 2.6, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.6,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'head', 'leftWrist', 'rightWrist'], blobs: [], bands: [] },
  props: [{ type: 'bench', at: [CAL.EDGE - CAL.BL / 2, 0, 0], yaw: 0, length: CAL.BL, height: CAL.BH }],
  keyFrames: [0.2, 1.4, 2.6, 3.3, 3.9],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-review' },
};
