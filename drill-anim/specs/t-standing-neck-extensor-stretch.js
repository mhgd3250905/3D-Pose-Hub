// t-standing-neck-extensor-stretch 站姿抱头低头 (standing hands-behind-head neck flexion stretch) · neck-relief r1 (2026-12-01), backlog,
// not in any App. Standard: tools/neck-relief-r1/standards/t-standing-neck-extensor-stretch.md.
// Standing tall, feet hip-width. Both hands come up and rest on the back of the head, left and right of the midline, fingers pointing up
// (they do not meet); the chin then drops slowly toward the chest (about 38 deg) and the hands only add their weight (no pulling).
// Static hold, then the head comes up and the hands come down. One 12 s loop: hands up 0.3-1.6 s, head down 1.8-3.0 s, hold to 8.8 s,
// head up to 9.8 s, hands down 10.0-11.4 s. The dose is a longer hold (text / voice).
// The head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js); the hands on the head follow it
// (drill-anim/lib/neck-relief-r1.mjs). Frame: head +Y, front +Z, body left +X.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, CONTACT, handTrack, standingBody, standingQa, STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 12, FLEX = 38;
const headW = t => win(t, 1.8, 3.0) * (1 - win(t, 8.8, 9.8));
const rowAt = t => [FLEX * headW(t), 0, 0];
const T = [0.3, 1.0, 1.6, 10.0, 10.4, 11.4];
// off: palm joint 0 mm off the back of the head (the default 41 mm left the V5 palm about 46 mm above it in check.mjs)
const hands = {
  left: handTrack('left', [{ c: CONTACT.backL, t: T, pole: [0.6, 1.5, 0.8], off: 0 }], rowAt),
  right: handTrack('right', [{ c: CONTACT.backR, t: T, pole: [-0.6, 1.5, 0.8], off: 0 }], rowAt),
};
const P = build(DUR, standingBody(hands), { stretch: headW });
export default {
  id: 't-standing-neck-extensor-stretch', name: '站姿抱头低头', nameEn: 'Standing Hands-Behind-Head Neck Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, t => (hands.left.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))),
      right: perFrame(DUR, t => (hands.right.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0.55, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 5 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 5,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 5.0, 11.8],
  qa: standingQa,
  neckRelief: STATUS,
};
