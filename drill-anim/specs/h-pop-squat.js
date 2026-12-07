// h-pop-squat 开合深蹲跳 (Pop Squat) · fitness-r14 batch 5 (2026-12-06, sandbox draft, Hark).
// Stand tall with the feet together and the arms hanging. Small dip, hop, land with the feet wide (about twice shoulder width, toes
// turned out 25 deg) on the balls of the feet and sink into a wide squat with the thighs about level, arms reaching forward to
// shoulder height for balance; drive up, hop the feet back together, land softly and stand tall. One rep = out + in.
// Loop 5 s = two reps of 2.5 s: stand 0-0.25, dip 0.25-0.45, push 0.45-0.55, flight out 0.55-0.80, absorb 0.80-1.15, bottom
// 1.15-1.35, drive 1.35-1.60, flight in 1.60-1.85, land and stand 1.85-2.25, stand 2.25-2.5. Facing +Z, head +Y, body left +X.
// Lift method of h-jump-lunge: floor feet, `lift` keeps each leg at <= 173.5 deg (straight on the balls of the feet at take-off)
// and tucks to the authored knee angle in the air; ankle heights per pitch measured for this model.
import { build, keys, sg, r4, armWrist, armDir } from './_home-armfix-r1.mjs';
import { TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const fps = 30, REP = 2.5, duration = 2 * REP;
const XN = 0.065, XW = 0.30, HN = 5, HW = 25;
// standing: knees ~174 with flat feet together; wide take-off 1.03 / narrow take-off 1.08 = both legs straight on the balls of the feet
// (round 1: narrow 1.05 left the knees at 158 at lift-off)
const PS = 0.957, PB = 0.58;
const K = pts => { const f = keys(pts, REP); return t => f(((t % REP) + REP) % REP); };
const spread = K([[0, 0], [0.55, 0], [0.80, 1], [1.60, 1], [1.85, 0]]);
const py = K([[0, PS], [0.25, PS], [0.45, PS - 0.07], [0.55, 1.08], [0.67, 1.15], [0.80, 1.00], [1.15, PB], [1.35, PB], [1.60, 1.03],
  [1.72, 1.10], [1.85, 1.02], [2.02, PS - 0.07], [2.25, PS]]);
const pz = K([[0, 0.005], [0.25, 0.005], [0.45, -0.02], [0.55, 0.005], [0.80, 0.005], [1.15, -0.07], [1.35, -0.07], [1.60, 0.005], [2.02, -0.02], [2.25, 0.005]]);
const lean = K([[0, 2], [0.25, 2], [0.45, 12], [0.55, 4], [0.80, 4], [1.15, 24], [1.35, 24], [1.60, 4], [1.85, 4], [2.02, 12], [2.25, 2]]);
const pitch = K([[0, 0], [0.40, 0], [0.55, 30], [0.67, 36], [0.80, 16], [0.95, 0], [1.40, 0], [1.60, 30], [1.72, 36], [1.85, 16], [2.0, 0]]);
const kneeTuck = K([[0, 175], [0.55, 175], [0.67, 150], [0.80, 166], [0.95, 175], [1.60, 175], [1.72, 150], [1.85, 166], [2.0, 175]]);
// arms (world flexion from hanging, deg): hang at the sides standing, swing back on the dip, forward to shoulder height in the squat
const arm = K([[0, 8], [0.25, 8], [0.45, -18], [0.62, 40], [0.80, 55], [1.15, 82], [1.35, 82], [1.55, 30], [1.85, 20], [2.02, -12], [2.30, 8]]);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const pelvis = t => [0, py(t), pz(t)];
const AH = [0.084, 0.1021, 0.12, 0.1376, 0.1542, 0.1696, 0.1838, 0.1967, 0.208, 0.2177, 0.2258, 0.2322, 0.2367];
const ankleH = p => { const x = Math.min(59.999, Math.max(0, p)) / 5, i = Math.floor(x); return AH[i] + (AH[i + 1] - AH[i]) * (x - i); };
// ball of the foot (toe joint) 0.18 m ahead of the ankle along the heading; it stays in place while the heel lifts
const footState = (s, t) => {
  const w = spread(t), x = sg(s) * (XN + (XW - XN) * w), hd = sg(s) * (HN + (HW - HN) * w), p = pitch(t);
  const back = 0.18 * (1 - Math.cos(p * Math.PI / 180));                 // ankle moves toward the ball as the heel lifts
  const ax = x + sg(s) * back * Math.sin(Math.abs(hd) * Math.PI / 180), az = back * Math.cos(hd * Math.PI / 180);
  const H = bodyX(pelvis(t), hipsAt(t)).hip(s);
  const d2 = (ax - H[0]) ** 2 + (az - H[2]) ** 2, R = reach(TH, SH, Math.min(173.5, kneeTuck(t)));
  const lift = Math.max(0, H[1] - Math.sqrt(Math.max(0, R * R - d2)) - ankleH(p));
  return { ax, az, hd, p, lift };
};
const foot = s => ({ mode: 'floor', at: t => { const f = footState(s, t); return r4([f.ax, f.az]); }, heading: t => +footState(s, t).hd.toFixed(3),
  pitch: t => +footState(s, t).p.toFixed(3), lift: t => +footState(s, t).lift.toFixed(4),
  poleLow: t => r4([sg(s) * (0.12 + 0.63 * spread(t)), 0.47, 1]) });
const AR = 0.4839;   // near full reach: elbows straight (~172.6 deg)
// abduction 12 deg while hanging (clears the thighs) -> 3 deg reaching forward (round 1: 12 deg splayed the arms ~30 deg out in the squat)
const psi = t => 12 - 9 * Math.max(0, Math.min(1, (arm(t) - 20) / 55));
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, arm(t) + lean(t), psi(t), AR, 0)),
  finger: t => r4(armDir(s, arm(t) + lean(t), psi(t))), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const P = build(duration, {
  pelvis: t => r4(pelvis(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat: t => Math.max(0, Math.min(1, (PS - py(t)) / (PS - PB))) });
export default {
  id: 'h-pop-squat', name: '开合深蹲跳', nameEn: 'Pop Squat',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: P.base, deltas: P.deltas },
  timeline: { duration, tracks: P.tracks },
  highlight: { groups: ['quadriceps', 'glute-max', 'adductors', 'calves'], side: 'both', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [0.45, 0.18, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, at: 0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0,
  keyFrames: [0, 0.55, 0.67, 1.25, 1.72, 2.3],
  qa: { pins: [], straight: [], allowContact: [] },
};
