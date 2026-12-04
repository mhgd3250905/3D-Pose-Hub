// h-toprock-charleston-step-slow Toprock 查尔斯顿步慢练 (Slow Toprock Charleston Step) · fitness-b16 (2026-12-04, sandbox draft, Hark).
// Built on h-toprock-back-step-slow (b12) / h-toprock-side-tap-slow (b13): same ball-point + pitch + heading foot model and the same
// guard <-> open arm poses (files unchanged, copied here). Stand feet about shoulder width, knees soft, no hop. Each tap 2 s:
//   0-2 s : the right foot points forward ~30 cm and touches down on its ball (heel up 32 deg), then comes home;
//   2-4 s : the left foot points back ~30 cm on its ball, then comes home;
//   4-6 s : the left foot points forward;  6-8 s : the right foot points back.   Loop 8 s.
// The weight stays on the standing foot (pelvis 2 cm over it), the hips turn with the tapping leg and the chest counter-turns,
// the arms swing open from the guard (opposite to the legs). One foot moves at a time; the other stays flat.
// Facing +Z, head +Y, body left = +X.
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 8, L = 0.14;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const w0 = keys([[0, 0], [0.1, 0], [0.7, 1], [1.2, 1], [1.8, 0]], DUR);
const sh = d => t => w0(t - d);
const WF = { right: sh(0), left: sh(4) }, WB = { left: sh(2), right: sh(6) };
const sgn = s => (s === 'left' ? 1 : -1);
const act = (s, t) => WF[s](t) + WB[s](t);
const HOME = s => [sgn(s) * 0.15 + sgn(s) * L * Math.sin(8 * DEG), L * Math.cos(8 * DEG)];
const FRONT = s => [sgn(s) * 0.17, L * Math.cos(8 * DEG) + 0.30];
const BACK = s => [sgn(s) * 0.13, L - 0.30];
const headingOf = s => sgn(s) * 8;
const pitchOf = (s, t) => 32 * ss(act(s, t) / 0.9);
function ball(s, t) { const H = HOME(s), F = FRONT(s), B = BACK(s), uf = ss(WF[s](t)), ub = ss(WB[s](t));
  return [H[0] + (F[0] - H[0]) * uf + (B[0] - H[0]) * ub, H[1] + (F[1] - H[1]) * uf + (B[1] - H[1]) * ub]; }
function footAt(s, t) {
  const B = ball(s, t), p = pitchOf(s, t) * DEG, h = headingOf(s) * DEG;
  return r4([B[0] - L * Math.cos(p) * Math.sin(h), B[1] - L * Math.cos(p) * Math.cos(h)]);
}
const lift = (s, t) => +(0.05 * Math.sin(Math.PI * act(s, t)) ** 2).toFixed(4);
const any = t => Math.max(act('left', t), act('right', t));
const fr = t => WF.right(t) + WF.left(t), bk = t => WB.right(t) + WB.left(t);
const yaw = t => 10 * (WF.right(t) + WB.left(t) - WF.left(t) - WB.right(t));
const pelvis = t => r4([0.02 * (act('right', t) - act('left', t)), 0.935 - 0.02 * any(t), 0.015 * fr(t) - 0.045 * bk(t)]);
const kneePole = s => t => { const a = footAt(s, t), h = headingOf(s) * DEG; return r4([a[0] + Math.sin(h) * 0.9, 0.5, a[1] + Math.cos(h) * 0.9]); };
const foot = s => ({ mode: 'floor', at: t => footAt(s, t), heading: () => headingOf(s),
  pitch: t => +pitchOf(s, t).toFixed(3), lift: t => lift(s, t), pole: kneePole(s) });
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const WG = s => [sgn(s) * 0.12, 1.18, 0.28], WO = s => [sgn(s) * 0.50, 1.13, 0.20];
const FG = s => [-sgn(s) * 0.3, 0.6, 0.6], FO = s => [sgn(s) * 0.75, 0.35, 0.45];
const NG = s => [-sgn(s) * 0.9, 0, 0.2], NO = s => [-sgn(s) * 0.25, -0.1, 1];
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(lerp(WG(s), WO(s), ss(any(t)))),
  finger: t => r4(nrm(lerp(FG(s), FO(s), ss(any(t))))),
  normal: t => r4(nrm(lerp(NG(s), NO(s), ss(any(t))))),
  poleUp: t => r4(lerp([sgn(s) * 0.45, 1.0, 0.0], [sgn(s) * 0.45, 0.95, -0.15], ss(any(t)))) });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], t => 3 - 5 * bk(t)]] },
  chest: { waist: [[[0, 1, 0], t => -0.7 * yaw(t)], [[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: any });
export default {
  id: 'h-toprock-charleston-step-slow', name: 'Toprock 查尔斯顿步慢练', nameEn: 'Slow Toprock Charleston Step',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.9, 0.2, 0.7], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 1.0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['glute-med', 'hip-flexors', 'calves'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 0.05, keyFrames: [0.05, 1.0, 3.0, 7.0],
  qa: { pins: [], allowContact: [] },
};
