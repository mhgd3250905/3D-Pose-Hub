// t-standing-levator-stretch 站姿肩胛提肌拉伸 (standing levator scapulae stretch) · neck-relief r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-standing-levator-stretch.md.
// Standing tall, feet hip-width. To stretch the RIGHT side (the back of the neck down to the top of the right shoulder blade): the face
// turns about 38 deg to the left and the chin drops (nose toward the left armpit), the left hand rests on the back of the head (no
// pulling), the right arm hangs long with that shoulder pressed down. Static hold. One 16 s loop = right side 0-8 s (enter 0.3-2.0 s,
// hold to 6.4 s, release), then the left side mirrored; the dose is a longer hold per side (text / voice).
// The head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js); the hand on the head is placed from the same motion
// (drill-anim/lib/neck-relief-r1.mjs). Frame: head +Y, front +Z, body left +X. Hands in world coordinates (the body stands still).
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, CONTACT, hang, handTrack, standingBody, standingQa, STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 16, HALF = 8, FLEX = 30, ROT = 38, LAT = 8, PRESS = 0.022;
// side s = the side being stretched; 0..1 weight of that side's head motion / shoulder press
const local = (s, t) => { const u = ((t % DUR) + DUR) % DUR; return s === 'right' ? u : u - HALF; };
const headW = (s, t) => { const k = local(s, t); return k < 0 || k >= HALF ? 0 : win(k, 1.0, 2.0) * (1 - win(k, 6.6, 7.4)); };
const pressW = (s, t) => { const k = local(s, t); return k < 0 || k >= HALF ? 0 : win(k, 0.8, 1.8) * (1 - win(k, 6.6, 7.6)); };
// right side: face turns left (rot +), chin down (flex +), slight tilt to the left (lat -); left side mirrored
const rowAt = t => { const r = headW('right', t), l = headW('left', t); return [FLEX * (r + l), LAT * (l - r), ROT * (r - l)]; };
// the opposite hand rests on the back of the head, just past the midline toward the stretched side
// off: palm joint 0 mm off the back of the head (the default 41 mm left the V5 palm 45 mm above it in check.mjs);
// around: the wrist passes behind and above the head (rigid with it) on its way to and from the far side
// the hand leaves the head (6.0-6.4 s) before the head comes back up (6.6-7.4 s), as a person would release the stretch
const ep = (c, t0, s) => ({ c, t: [t0 + 0.2, t0 + 1.0, t0 + 1.6, t0 + 6.0, t0 + 6.4, t0 + 7.8], pole: null, off: 0,
  around: [[(s === 'left' ? 1 : -1) * 0.13, 1.79, -0.13], [0, 1.80, -0.16]] });
const hands = {
  left: handTrack('left', [{ ...ep(CONTACT.backCR, 0, 'left'), pole: [0.75, 1.6, 0.55] }], rowAt, t => hang('left', 6 + 8 * pressW('left', t))),
  right: handTrack('right', [{ ...ep(CONTACT.backCL, HALF, 'right'), pole: [-0.75, 1.6, 0.55] }], rowAt, t => hang('right', 6 + 8 * pressW('right', t))),
};
const P = build(DUR, standingBody(hands, {
  left: t => [0, +(-PRESS * pressW('left', t)).toFixed(4), 0], right: t => [0, +(-PRESS * pressW('right', t)).toFixed(4), 0] }),
  { stretch: t => headW('right', t) + headW('left', t) });
export default {
  id: 't-standing-levator-stretch', name: '站姿肩胛提肌拉伸', nameEn: 'Standing Levator Scapulae Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, t => (hands.left.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))),
      right: perFrame(DUR, t => (hands.right.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0.2, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 4,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 4.0, 12.0],
  qa: standingQa,
  neckRelief: STATUS,
};
