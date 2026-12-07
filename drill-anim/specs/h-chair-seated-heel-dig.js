// h-chair-seated-heel-dig 坐椅交替伸腿脚跟点地 (Chair-Seated Alternating Heel Dig) · fitness-b17 (2026-12-04, sandbox draft, Hark).
// Seated set-up = b16 h-chair-seated-toe-raise (b14/b15 chair-seated base, files unchanged): pelvis on the seat, back tall, arms hanging
// relaxed beside the chair (straight elbows), feet flat about hip width. Sitting toward the front of the seat (chair 12 cm further back
// than the base, seat front edge ~5 cm ahead of the hip joints) so the straightened leg clears the seat edge.
// One leg reaches forward: the foot lifts a little, the knee straightens (~175 deg), toes pull up 25 deg and the heel lightly touches
// the floor ahead; hold; the foot comes back flat to its start. Then the other leg. The standing foot and the seat stay still.
// Facing +Z, head +Y, body left = +X. Loop 8 s, each side 4 s: 0.4 rest, 1.2 out, 0.9 heel down hold, 1.2 back, 0.3 rest.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 8, TOE = 25, ZT = 0.746, XT = 0.15, Z0 = 0.36, X0 = 0.14;
const rep = t0 => [[t0, 0], [t0 + 0.4, 0], [t0 + 1.6, 1], [t0 + 2.5, 1], [t0 + 3.7, 0]];
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const U = { right: keys([...rep(0), [4, 0], [8, 0]], DUR), left: keys([[0, 0], ...rep(4), [8, 0]], DUR) };
const both = t => U.left(t) + U.right(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: r4(armWrist(s, 15, 25, 0.4842, 0)),
  finger: r4(armDir(s, 15, 25)), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
// out: the foot rises 5 cm in the first 20 % of the move, travels forward (done at 80 %, toes up -TOE by then) and in the last 20 %
// only comes straight down onto the heel, so the heel never drags along the floor (and the reverse on the way back)
const foot = s => ({ mode: 'floor',
  at: t => { const u = ss(U[s](t) / 0.8); return r4([sg(s) * (X0 + (XT - X0) * u), Z0 + (ZT - Z0) * u]); },
  heading: sg(s) * 4,
  pitch: t => +(-TOE * ss(U[s](t) / 0.8)).toFixed(3),
  lift: t => { const u = U[s](t); return +(0.05 * ss(u / 0.2) * (1 - ss((u - 0.8) / 0.2))).toFixed(4); },
  pole: t => r4([sg(s) * 0.15, 0.75, 1]) });
const P = build(DUR, {
  pelvis: [0, 0.52, 0.02], hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { dig: both });
export default {
  id: 'h-chair-seated-heel-dig', name: '坐椅交替伸腿脚跟点地', nameEn: 'Chair-Seated Alternating Heel Dig',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'hip-flexors', 'tibialis'], side: 'both', pulseTrack: 'dig', pulseBase: 0.3 },
  camera: { dir: [1, 0.15, 0.5], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 515 },
  stillAt: 2.0,
  props: [{ type: 'chair', at: [0, 0, -0.15], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.2, 2.0, 3.8, 6.0],
  qa: { pins: [], straight: [], allowContact: [] },
};
