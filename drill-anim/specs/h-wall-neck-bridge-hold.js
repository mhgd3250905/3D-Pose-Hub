// h-wall-neck-bridge-hold 靠墙后脑撑 (Wall Neck Bridge Hold) · fitness-yao (Hark, 2026-12-07, branch hark/fitness-yao).
// Source: B站「刀刻特Yao」#179 BV1gJVc6xEvA (neck bridge detail, wall version). Standing with the back to a wall, feet about one step
// from it, hip-width; a folded towel hangs on the wall at head height; arms crossed on the chest. Keeping the whole body one straight
// line (ankles, knees, hips, shoulders, head), lean back as one piece until the back of the head rests on the towel; press the head
// gently into the wall and hold (neck back working, head not turning or tilting); then press away and come back to standing.
// The lean is kept modest (LEAN deg from vertical) and the demo hold is short (about 5 s; the dose holds longer).
// Closed form, no solver: the rest standing body (knees KB short of straight) is rotated as one rigid piece about the ankle line
// (world X axis through the ankle joints); feet stay flat on the floor ('floor' mode, fixed at), hands ride in the chest frame.
// Loop 10 s: stand 0.5, lean back 1.6, hold 5.4, come up 1.6, stand 0.9.
// Frame: front +Z, up +Y, wall behind the body (face at z = WZ).
import { build, keys, r4, rot } from './_home-armfix-r1.mjs';
import { REST } from './_home-armfix-r1.mjs';

const DUR = 10;
// LEAN deg from vertical; AY ankle joint height (floor mode, pitch 0); PD pelvis drop from the rest standing height (soft knees);
// WZ wall face z; TW towel thickness on the wall (towel face at WZ + TW); TY towel top edge, TH towel height (folded towel hung on the wall
// face at back-of-head height; required: true keeps it when the recipe drops exercise mats)
export const CAL = { LEAN: 13, AY: 0.0894, PD: 0.006, AZ: 0.0, WZ: -0.457, TW: 0.025, TY: 1.72, TH: 0.26 };
export const lean = keys([[0, 0], [0.5, 0], [2.1, 1], [7.5, 1], [9.1, 0]], DUR);
const A = [0, CAL.AY, CAL.AZ];
const P0 = [REST.pelvis[0], REST.pelvis[1] - CAL.PD, REST.pelvis[2] - REST.hip('left')[2] + CAL.AZ];
// rotate about +X through the ankle line: negative = top of the body moves to -Z (toward the wall)
export const pelvisAt = t => { const a = -CAL.LEAN * lean(t); const v = rot([P0[0] - A[0], P0[1] - A[1], P0[2] - A[2]], [1, 0, 0], a); return r4([A[0] + v[0], A[1] + v[1], A[2] + v[2]]); };
const chestHand = (at, fin, pole) => ({ mode: 'free', frame: 'chest', palmAt: at, finger: fin, normal: [0, -0.25, -1], poleUp: pole });
const foot = s => ({ mode: 'floor', at: [s === 'left' ? 0.09 : -0.09, CAL.AZ], heading: s === 'left' ? 5 : -5, pitch: 0, pole: [s === 'left' ? 0.12 : -0.12, 0.55, 0.9] });
const P = build(DUR, {
  pelvis: pelvisAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(-CAL.LEAN * lean(t)).toFixed(4)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { right: chestHand([0.106, 1.335, 0.152], [0.55, 0.45, -0.5], [-0.12, 1.10, 0.22]), left: chestHand([-0.074, 1.312, 0.166], [-0.55, 0.45, -0.5], [0.10, 1.10, 0.24]) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: lean });
export const probe = { pelvisAt, lean };
export default {
  id: 'h-wall-neck-bridge-hold', name: '靠墙后脑撑', nameEn: 'Wall Neck Bridge Hold',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'hold', pulseBase: 0.3 },
  camera: { dir: [1, 0.18, 0.35], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 512 },
  stillAt: 4.0,
  shadow: { joints: ['pelvis', 'leftToe', 'rightToe'], blobs: [], bands: [] },
  props: [
    { type: 'wall', at: [0, 0, CAL.WZ], yaw: 0, size: [1.4, 2.2, 0.12] },
    { type: 'mat', block: true, required: true, role: 'towel', at: [0, CAL.TY, CAL.WZ + CAL.TW / 2], size: [0.30, CAL.TW, CAL.TH], colour: '#d9d2c3', edgeColour: '#c8bfae' },
  ],
  keyFrames: [0.3, 1.3, 4.0, 8.3],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: ['handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso', 'forearmL|forearmR', 'handL|forearmR', 'handR|forearmL'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
