// t-standing-shrug-release 耸肩-沉肩放松 (standing shrug and release, upper-trapezius relaxation) · neck-relief r1 (2026-12-01), backlog,
// not in any App. Standard: tools/neck-relief-r1/standards/t-standing-shrug-release.md.
// Standing tall, arms long at the sides, head still. Breathe in and lift both shoulders toward the ears, hold; breathe out and let them
// drop, then press them gently down, hold; return to neutral. Two reps per 12 s loop: up 0.3-1.3 s, hold to 3.0 s, drop and press
// down 3.0-3.8 s, hold to 5.0 s, neutral 5.0-5.8 s. The hands ride up and down with the shoulders (the arms stay long).
// Shoulder blades move by the hub shoulders shift (V5 follows with v5.scapulaShift). Frame: head +Y, front +Z, body left +X.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, hang, standingBody, standingQa, STATUS, r4 } from '../lib/neck-relief-r1.mjs';
// UP 55 mm (h-db-shrug uses 50): at 35 mm the V5 shoulder outline rose only about 3 px of 360 (the trapezius skin follows the
// torso and neck, so a scapula lift shows at roughly half its size)
const DUR = 12, REP = 6, UP = 0.055, DOWN = 0.02;
const upW = t => { const k = ((t % REP) + REP) % REP; return win(k, 0.3, 1.3) * (1 - win(k, 3.0, 3.8)); };
const downW = t => { const k = ((t % REP) + REP) % REP; return win(k, 3.0, 3.8) * (1 - win(k, 5.0, 5.8)); };
const dy = t => UP * upW(t) - DOWN * downW(t);
const arm = s => ({ mode: 'free', frame: 'world', wrist: t => r4(hang(s, 6, dy(t)).w), finger: r4(hang(s).f), normal: r4(hang(s).n),
  poleUp: [s === 'left' ? 0.5 : -0.5, 1.2, -0.4] });
const P = build(DUR, standingBody({ left: arm('left'), right: arm('right') }, { shift: t => [0, +dy(t).toFixed(4), 0] }), { stretch: upW });
export default {
  id: 't-standing-shrug-release', name: '耸肩-沉肩放松', nameEn: 'Standing Shrug and Release',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => mix({ relax: 1 })), right: perFrame(DUR, () => mix({ relax: 1 })) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.12, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 2 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 2,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 2.0, 4.4],
  qa: standingQa,
  neckRelief: STATUS,
};
