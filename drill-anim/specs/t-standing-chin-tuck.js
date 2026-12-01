// t-standing-chin-tuck 站姿收下巴 (standing chin tuck / deep neck flexor activation) · neck-relief r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-standing-chin-tuck.md.
// Standing tall, arms relaxed at the sides. The head glides straight back (a "double chin"), the face stays level (no nodding down, no
// looking up), holds, then glides forward to neutral. Three reps per 12 s loop: glide back 0.4-1.2 s, hold to 2.8 s, return to 3.6 s.
// The glide is drawn on V5 only, as the lower neck extending and the head flexing on it by about the same angle (spec v5r2.head
// 5-number rows [flex, lat, rot, neckFlex, headFlex], tools/neck-relief-r1/v5/v5r2-ext.js). Frame: head +Y, front +Z, body left +X.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { win, hang, standingBody, standingQa, STATUS, r4 } from '../lib/neck-relief-r1.mjs';
const DUR = 12, REP = 4, NECK_EXT = 10, HEAD_FLEX = 12;
const tuckW = t => { const k = ((t % REP) + REP) % REP; return win(k, 0.4, 1.2) * (1 - win(k, 2.8, 3.6)); };
const rowAt = t => [0, 0, 0, -NECK_EXT * tuckW(t), HEAD_FLEX * tuckW(t)];
const arm = s => { const H = hang(s); return { mode: 'free', frame: 'world', wrist: r4(H.w), finger: r4(H.f), normal: r4(H.n), poleUp: [s === 'left' ? 0.5 : -0.5, 1.2, -0.4] }; };
const P = build(DUR, standingBody({ left: arm('left'), right: arm('right') }), { stretch: tuckW });
export default {
  id: 't-standing-chin-tuck', name: '站姿收下巴', nameEn: 'Standing Chin Tuck',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, () => mix({ relax: 1 })), right: perFrame(DUR, () => mix({ relax: 1 })) } },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  // three-quarter side view so the backward glide of the head reads
  camera: { dir: [0.9, 0.12, 0.55], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 2 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 2,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 2.0, 3.8],
  qa: standingQa,
  neckRelief: STATUS,
};
