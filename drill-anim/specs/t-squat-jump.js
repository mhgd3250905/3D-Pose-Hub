// t-squat-jump 深蹲跳 (squat jump, soft landing) · b-boy r1 batch 4 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-squat-jump.md.
// Feet hip-width, standing tall. Dip into a half squat with the arms swinging back, then jump straight up driving the arms forward and
// up, rise onto the toes as the legs straighten, leave the floor, land on the balls of the feet with soft knees and sink into the next
// dip. Leg power for power-move entries, jumps into freezes and toprock bounce. 6 s loop = 2 reps of 3 s: stand 0-0.3, dip 0.3-1.1,
// pause to 1.25, drive up onto the toes 1.25-1.5, flight 1.5-1.9, land and absorb 1.9-2.2, stand up 2.2-3.0.
// Body of t-spanish-squat without the band (pelvis, lean and arms are functions of time; no solver). Feet are floor feet whose `lift`
// carries them through the flight; their pitch rises onto the toes at the push and in the air. Frame: facing +Z, head +Y, body left +X.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
// TOES 0.104: on the toes (pitch 32) the ankle rises ~10 cm, so the pelvis rises as much to keep the push and flight legs long
// (round 1: 0.05 left the knees at ~136 deg in the air)
const DUR = 6, REP = 3, PY = 0.957, TOES = 0.104, AIR = 0.12;
const k = t => ((t % REP) + REP) % REP;
const K = (pts) => { const f = keys(pts, REP); return t => f(k(t)); };
// pelvis height above standing (m) and back shift (m); lean of the trunk (deg); world arm flexion from hanging (deg; - = behind)
// touchdown at 1.9 s on the balls of the feet (pitch 20): the ankle sits ~sin(20)/sin(32) of the push height, so the pelvis is at
// 0.65 x TOES there (round 2 kept the full TOES and the feet hung 34 mm above the floor at touchdown, legs clamped at full length)
const dy = K([[0, 0], [0.3, 0], [1.1, -0.25], [1.25, -0.25], [1.5, TOES], [1.7, TOES + AIR], [1.9, 0.65 * TOES], [2.05, -0.12], [2.2, -0.14], [2.95, 0]]);
const dz = K([[0, 0], [0.3, 0], [1.1, -0.12], [1.25, -0.12], [1.5, 0], [1.9, 0], [2.2, -0.07], [2.95, 0]]);
const lean = K([[0, 2], [0.3, 2], [1.1, 30], [1.25, 30], [1.5, 4], [1.9, 4], [2.2, 20], [2.95, 2]]);
const arm = K([[0, 10], [0.3, 10], [1.1, -28], [1.25, -28], [1.5, 110], [1.9, 120], [2.2, 40], [2.95, 10]]);
// feet: lift (m) and pitch (deg, + = toes down): flat while standing and dipping, onto the toes at the push, pointed in the air
const lift = K([[0, 0], [1.5, 0], [1.7, AIR], [1.9, 0], [2.95 - 1e-3, 0]]);
const pitch = K([[0, 0], [1.25, 0], [1.5, 32], [1.7, 36], [1.9, 20], [2.05, 0], [2.95 - 1e-3, 0]]);
const MAT = 0;
// arms 12 deg out so the back swing clears the thighs; reach 0.478 = elbows ~165 deg (round 1: 4 deg / 0.47 = elbows 150, forearm on the thigh)
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, arm(t) + lean(t), 12, 0.478, 0.03)),
  finger: t => r4(armDir(s, arm(t) + lean(t), 12)), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const foot = s => ({ mode: 'floor', at: [sg(s) * 0.115, 0], heading: sg(s) * 6, pitch: t => +pitch(t).toFixed(3), lift: t => +(MAT + lift(t)).toFixed(4),
  poleLow: [sg(s) * 0.3, 0.6, 1] });
const P = build(DUR, {
  pelvis: t => r4([0, PY + dy(t), 0.012 + dz(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { jump: t => +(lift(t) > 1e-4 ? 1 : 0) });
export default {
  id: 't-squat-jump', name: '深蹲跳', nameEn: 'Squat Jump',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves'], side: 'both', pulseTrack: 'jump', pulseBase: 0.3 },
  camera: { dir: [1, 0.15, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.16, k: 0.85, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 700, height: 860, cx: 512, cy: 515 },
  stillAt: 1.7,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 1.2, 1.7, 2.2],
  qa: { pins: [], straight: [], allowContact: [] },
  neckRelief: { ...STATUS, batch: 4, series: 'bboy' },
};
