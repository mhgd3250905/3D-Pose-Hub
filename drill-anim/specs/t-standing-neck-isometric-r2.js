// R3 review revision of the existing candidate. The stable action ID is preserved.
// t-standing-neck-isometric 颈部等长抗阻 (standing four-way neck isometrics) · neck-relief r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-standing-neck-isometric.md.
// Standing tall. A hand rests on the head and the head pushes into it while the hand holds it still: the head does not move (isometric),
// the effort is shown by the hold. Four directions per 24 s loop, 6 s each (hand on 0.2-1.3 s, push 1.3-4.7 s, hand off to 5.8 s):
//   front = right palm on the forehead, right = right palm on the right side of the head, left = left palm on the left side,
//   back = both palms on the back of the head. The dose is 5-10 s per direction (text / voice).
// The hands are placed on the V5 head surface (drill-anim/lib/neck-relief-r1.mjs); the head stays in its neutral pose (v5r2.head = 0).
// Frame: head +Y, front +Z, body left +X.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, CONTACT, handTrack, standingBody, standingQa, STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 24, SEG = 6;
const rowAt = () => [0, 0, 0];
const T = s0 => [s0 + 0.2, s0 + 0.8, s0 + 1.3, s0 + 4.7, s0 + 5.1, s0 + 5.8];
// off = palm joint off the head surface per contact (m), calibrated against the V5 hand-to-head gap in check.mjs
// (the default 41 mm left the palm 34-50 mm above the head)
const hands = {
  right: handTrack('right', [
    { c: CONTACT.forehead, t: T(0), pole: [-0.9, 1.0, 0.6], off: 0.000 },
    { c: CONTACT.sideR, t: T(SEG), pole: [-1.0, 1.4, 0.2], off: 0.010 },
    { c: CONTACT.backR, t: T(3 * SEG), pole: [-0.6, 1.5, 0.8], off: 0.001 }], rowAt),
  left: handTrack('left', [
    { c: CONTACT.sideL, t: T(2 * SEG), pole: [1.0, 1.4, 0.2], off: 0.010 },
    { c: CONTACT.backL, t: T(3 * SEG), pole: [0.6, 1.5, 0.8], off: 0.001 }], rowAt),
};
// effort track (highlight pulse): on while a hand is fully on the head
const push = t => { const k = ((t % SEG) + SEG) % SEG; return win(k, 1.3, 1.8) * (1 - win(k, 4.3, 4.7)); };
const P = build(DUR, standingBody(hands), { stretch: push });
export default {
  id: 't-standing-neck-isometric', name: '颈部等长抗阻', nameEn: 'Standing Neck Isometrics',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, () => [0, 0, 0]),
    hands: { left: perFrame(DUR, t => (hands.left.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))),
      right: perFrame(DUR, t => (hands.right.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0.4, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 3 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 3,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [3.0, 9.0, 15.0, 21.0],
  qa: standingQa,
  neckRelief: STATUS,
};
