// h-standing-arm-circles 站姿直臂绕环 (Standing Arm Circles) · fitness-b15 (2026-12-04, sandbox draft, Hark).
// Standing set-up = b14 h-standing-y-raise (narrow stance, knees 176 deg, file unchanged). Straight arms rise sideways to a T
// (palms down); three slow forward circles growing to about 30 deg, then three backward circles; lower. Trunk still.
// Arm direction (rest frame) = lateral axis tilted by R toward (up cos w, forward sin w); R eases in/out of each circling block so
// the T is passed through between directions. Facing +Z, head +Y, body left = +X.
// Loop 12 s: 0.4 rest, 1.2 raise, 4.2 forward (3 x 1.4), 4.2 backward (3 x 1.4), 1.2 lower, 0.8 rest.
import { build, keys, armDir, sg, r4, norm, REST } from '../lib/home-anim.mjs';
const DUR = 12, FX = 0.11, AR = 0.4842, RM = 30 * Math.PI / 180;
const raise = keys([[0, 0], [0.4, 0], [1.6, 1], [10.0, 1], [11.2, 0]], DUR);
const R = keys([[0, 0], [1.6, 0], [2.6, RM], [5.0, RM], [5.8, 0], [6.6, RM], [9.2, RM], [10.0, 0]], DUR);
const w = t => t < 1.6 ? 0 : t < 5.8 ? 2 * Math.PI * (t - 1.6) / 1.4 : t < 10.0 ? -2 * Math.PI * (t - 5.8) / 1.4 : 0;
const dir = (s, t) => {
  if (t < 1.6 || t >= 10.0) return armDir(s, 0, 14 + 76 * raise(t));
  const r = R(t), a = w(t); return norm([sg(s) * Math.cos(r), Math.sin(r) * Math.cos(a), Math.sin(r) * Math.sin(a)]);
};
const pal = (s, t) => { const d = dir(s, t), k = raise(t);
  const n0 = norm([-sg(s) * (1 - k), -k, 0.0001]); const dt = n0[0] * d[0] + n0[1] * d[1] + n0[2] * d[2];
  return norm([n0[0] - dt * d[0], n0[1] - dt * d[1], n0[2] - dt * d[2]]); };
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => { const S = REST.shoulder(s), d = dir(s, t); return r4([S[0] + d[0] * AR, S[1] + d[1] * AR, S[2] + d[2] * AR]); },
  finger: t => r4(dir(s, t)), normal: t => r4(pal(s, t)), poleUp: [sg(s) * 0.2, 0.4, -1.0] });
const P = build(DUR, {
  pelvis: [0, 0.95, 0.01],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 6, pitch: 0, poleLow: [0.3, 0.45, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -6, pitch: 0, poleLow: [-0.3, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 176, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 176, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { circle: t => Math.min(1, R(t) / RM) });
export default {
  id: 'h-standing-arm-circles', name: '站姿直臂绕环', nameEn: 'Standing Arm Circles',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'circle', pulseBase: 0.3 },
  camera: { dir: [1, 0.2, 0.55], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 3.35, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.35,
  props: [],
  keyFrames: [0.2, 1.6, 2.3, 7.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};
