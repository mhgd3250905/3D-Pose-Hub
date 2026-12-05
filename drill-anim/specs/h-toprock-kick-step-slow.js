// h-toprock-kick-step-slow 托普洛克踢步慢练 (Slow Toprock Kick Step, No Hop) · fitness-b9 (2026-12-04, sandbox draft).
// Same style as h-toprock-salsa-step-slow (b6). Stand feet hip width, knees soft, forearms crossed in front of the chest.
// Per side 2 s, no hop, the standing foot stays flat and planted the whole time:
//   1 the right knee lifts (chamber, arms open);  2 the lower leg kicks forward low (foot below knee height, toes pointed,
//   the whole foot moves as one with the shin);  3 the lower leg folds back to the chamber;  4 the foot lands back home next to
//   the left foot and both knees do one small sink (arms cross).  Then the same with the left leg.  Loop 4 s.
// Frame: head +Y, front +Z, body left +X. Foot 'floor' mode: at = ankle xz, lift raises the whole foot. The pelvis moves
// over the standing foot while the other foot is up, and back a little during the kick (balance).
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 4, L = 0.14;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const sgn = s => (s === 'left' ? 1 : -1);
const HOMEB = s => [sgn(s) * 0.12 + sgn(s) * L * Math.sin(6 * DEG), L * Math.cos(6 * DEG)];
const HOMEA = s => { const B = HOMEB(s), h = sgn(s) * 6 * DEG; return [B[0] - L * Math.sin(h), B[1] - L * Math.cos(h)]; };
// active-leg keys in local time 0..2 s: [t, ankle dx toward midline (+ = inward), ankle z, lift, pitch]
const K = [[0, 0, null, 0, 0], [0.12, 0, null, 0, 0], [0.55, 0.01, 0.12, 0.30, 25], [0.65, 0.01, 0.13, 0.30, 27],
  [1.0, 0.02, 0.56, 0.20, 38], [1.15, 0.02, 0.56, 0.20, 38], [1.5, 0.01, 0.13, 0.30, 25], [1.62, 0.01, 0.12, 0.30, 24],
  [1.92, 0, null, 0, 0], [2.0, 0, null, 0, 0]];
function act(s, lt) {   // ankle xz, lift, pitch of the active foot
  const A0 = HOMEA(s);
  let i = 0; while (i < K.length - 2 && lt > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ss((lt - a[0]) / (b[0] - a[0]));
  const val = k => [A0[0] - sgn(s) * k[1], k[2] === null ? A0[1] : k[2], k[3], k[4]];
  const A = val(a), Bv = val(b);
  // landing: lift eases to 0 slightly before the foot reaches home in xz (ball never scrapes)
  return A.map((x, j) => x + (Bv[j] - x) * u);
}
const activeSide = t => (((t % DUR) + DUR) % DUR < 2 ? 'right' : 'left');
const st = (s, t) => { t = ((t % DUR) + DUR) % DUR; const lt = t % 2;
  if (s === activeSide(t)) return act(s, lt); const A = HOMEA(s); return [A[0], A[1], 0, 0]; };
const up = t => { t = ((t % DUR) + DUR) % DUR; const lt = t % 2; return ss(lt / 0.25) * (1 - ss((lt - 1.75) / 0.17)); };   // foot off the floor
const kick = t => { const lt = (((t % DUR) + DUR) % DUR) % 2; return ss((lt - 0.65) / 0.35) * (1 - ss((lt - 1.15) / 0.35)); };
const sink = t => { const lt = (((t % DUR) + DUR) % DUR) % 2; return Math.sin(Math.PI * Math.min(1, Math.max(0, (lt - 1.82) / 0.36))) ** 2
  + Math.sin(Math.PI * Math.min(1, Math.max(0, (lt + 0.18) / 0.36))) ** 2 * (lt < 0.18 ? 1 : 0); };
const heading = s => sgn(s) * 6;
const kneePole = s => t => { const q = st(s, t), u = s === activeSide(t) ? up(t) : 0;
  return r4([q[0] + sgn(s) * 0.05, 0.5 + 0.35 * u, q[1] + 0.9]); };
const foot = s => ({ mode: 'floor', at: t => r4(st(s, t).slice(0, 2)), heading: () => heading(s), pitch: t => +st(s, t)[3].toFixed(3),
  lift: t => +st(s, t)[2].toFixed(4), pole: kneePole(s) });
const pelvis = t => { const s = activeSide(t), u = up(t), k = kick(t);
  return r4([-sgn(s) * 0.075 * u, 0.94 - 0.03 * sink(t) - 0.015 * u, 0.02 - 0.035 * k]); };
const yaw = t => -sgn(activeSide(t)) * 6 * kick(t);
const arm = t => up(t);
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const WX = { right: [0.01, 1.14, 0.27], left: [-0.01, 1.23, 0.25] };
const WO = { right: [-0.50, 1.13, 0.20], left: [0.50, 1.13, 0.20] };
const FX = s => [-sgn(s), 0.05, 0.15], FO = s => [sgn(s) * 0.75, 0.35, 0.45];
const NX = () => [0, -0.2, -1], NO = s => [-sgn(s) * 0.25, -0.1, 1];
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(lerp(WX[s], WO[s], ss(arm(t)))), finger: t => r4(nrm(lerp(FX(s), FO(s), ss(arm(t))))),
  normal: t => r4(nrm(lerp(NX(s), NO(s), ss(arm(t))))),
  poleUp: t => r4(lerp([sgn(s) * 0.48, s === 'left' ? 1.2 : 1.1, 0.16], [sgn(s) * 0.45, 0.95, -0.15], ss(arm(t)))) });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], t => 3 + 5 * kick(t)]] },
  chest: { waist: [[[0, 1, 0], t => -0.6 * yaw(t)], [[1, 0, 0], t => -3 * kick(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: t => up(t) });
export default {
  id: 'h-toprock-kick-step-slow', name: '托普洛克踢步慢练', nameEn: 'Slow Toprock Kick Step',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.9, 0.18, 0.75], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 1.0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['hip-flexors', 'quadriceps'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 1.05, keyFrames: [0.1, 0.6, 1.05, 1.95],
  qa: { pins: [], allowContact: [] },
};
