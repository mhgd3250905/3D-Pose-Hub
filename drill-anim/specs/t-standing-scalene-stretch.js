// t-standing-scalene-stretch 站姿斜角肌拉伸 (standing scalene stretch) · neck-relief r1 batch 2 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-standing-scalene-stretch.md.
// Standing tall. To stretch the RIGHT side of the front of the neck: the left hand crosses the chest and rests flat just below the
// right collarbone (holds it down, no pressing in), the head tilts to the LEFT (left ear toward the left shoulder) and the chin lifts
// a little (about 8 deg; never a full backward bend); the right arm hangs long. Static hold. One 16 s loop = right side 0-8 s (hand on
// 0.2-1.6 s, head 1.0-2.0 s, hold to 6.4 s, release), then the left side mirrored; the dose is a longer hold per side (text / voice).
// The head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js); the hand rests on the chest (rigid with the
// torso, drill-anim/lib/neck-relief-r1.mjs CONTACT.clavR / clavL). Frame: head +Y, front +Z, body left +X.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, CONTACT, handTrack, standingBody, standingQa, STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 16, HALF = 8, LAT = 30, UP = 8;
const local = (s, t) => { const u = ((t % DUR) + DUR) % DUR; return s === 'right' ? u : u - HALF; };
// s = the side being stretched
const headW = (s, t) => { const k = local(s, t); return k < 0 || k >= HALF ? 0 : win(k, 1.0, 2.0) * (1 - win(k, 6.4, 7.2)); };
// right side: head tilts left (lat -), chin up (flex -); left side mirrored
const rowAt = t => { const r = headW('right', t), l = headW('left', t); return [-UP * (r + l), LAT * (l - r), 0]; };
const still = () => [0, 0, 0];   // the chest does not move: the contact stays at its rest place
// the hand crosses in front of the body (no lateral swing): via a point in front of the lower chest
// off calibrated: 0.02 left the palm 15 mm off the shirt; via 0.36 m in front of the hips: at 0.30 the hand brushed the stomach
// (15-18 mm into the shirt) on its way up
const ep = (c, t0, s) => ({ c, t: [t0 + 0.2, t0 + 1.0, t0 + 1.6, t0 + 6.8, t0 + 7.2, t0 + 7.9], swing: false, off: 0.007,
  via: { w: [(s === 'left' ? 1 : -1) * 0.08, 1.12, 0.36], f: [(s === 'left' ? -1 : 1) * 0.7, 0.7, 0], n: [0, 0, -1] },
  pole: [(s === 'left' ? 1 : -1) * 0.9, 0.9, 0.4] });
const hands = {
  left: handTrack('left', [ep(CONTACT.clavR, 0, 'left')], still),
  right: handTrack('right', [ep(CONTACT.clavL, HALF, 'right')], still),
};
const P = build(DUR, standingBody(hands), { stretch: t => headW('right', t) + headW('left', t) });
export default {
  id: 't-standing-scalene-stretch', name: '站姿斜角肌拉伸', nameEn: 'Standing Scalene Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, t => (hands.left.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))),
      right: perFrame(DUR, t => (hands.right.w(t) > 0 ? mix({ rest: 1 }) : mix({ relax: 1 }))) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.12, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 4,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 4.0, 12.0],
  // the forearm rests across the chest by design (capsule hulls overlap); surface contact is checked on the mesh (check.mjs --gap)
  qa: { ...standingQa, allowContact: [...standingQa.allowContact, 'forearmL|torso', 'forearmR|torso'] },
  neckRelief: { ...STATUS, batch: 2 },
};
