// h-prone-w-raise 俯卧 W 字上提 (Prone W Raise) · fitness-r14 batch 3 (2026-12-06, sandbox draft, Hark).
// W arm geometry of t-prone-t-w (W half only). Lying face down on the mat, legs long, forehead low, neck neutral. Elbows bent ~90 deg,
// upper arms ~45 deg from the body, forearms toward the head and turned up (hands a little higher than the elbows) = "W".
// Shoulder blades squeeze back and down and lift the arms and the chest slightly off the mat, hold 1.5 s, lower. No reset between reps.
// Loop 8 s, two reps: 0.3 rest / 1.0 lift / 1.5 hold / 1.0 lower / 0.2 rest.
import { build, keys } from '../lib/home-anim.mjs';
import { V } from '../lib/flare2-r3.mjs';
const DUR = 8;
const shape = () => 1;   // W only
const rep = s => [[s, 0], [s + 0.3, 0], [s + 1.3, 1], [s + 2.8, 1], [s + 3.8, 0]];
const lift = keys([...rep(0), ...rep(4)], DUR);
const UA = 0.2567, FA = 0.2281, ARM = 0.4835;
const T_REST = -10.8, T_LIFT = 3;        // T: arm elevation (deg toward the back/ceiling) resting on the mat / lifted
const W_ABD = 45, W_REST = -28, W_LIFT = -11, W_ER0 = 6, W_ER1 = 14;   // W: upper arm from the body, elevation, forearm turned up (deg)
const RETRACT = 0.014, CHEST = 5;                 // shoulder blades squeezed together at the top (m, toward the back)
const SH = s => [s === 'left' ? 0.1879 : -0.1879, 1.3702, -0.0042];
const sx = s => (s === 'left' ? 1 : -1);
const shiftAt = t => [0, 0, -RETRACT * lift(t)];
// rotate a rest-frame direction up toward the back (-Z) about the body long axis (Y) by deg, for side s
const up = (d, s, deg) => V.rot(d, [0, 1, 0], sx(s) * deg);
function arm(s, t) {
  const l = lift(t), w = shape(t), S = V.add(SH(s), shiftAt(t));
  // T: straight out to the side; thumb toward the back (palm faces the head end); elbow (olecranon) toward the feet
  const dT = up([sx(s), 0, 0], s, T_REST + (T_LIFT - T_REST) * l);
  const T = { wrist: V.add(S, V.mul(dT, ARM)), finger: dT, normal: [0, 1, 0], pole: V.add(V.add(S, V.mul(dT, 0.25)), [0, -0.3, 0]) };
  // W: upper arm out and down toward the hips, forearm toward the head, turned up toward the back by ER
  const a = W_ABD * Math.PI / 180, ev = W_REST + (W_LIFT - W_REST) * l;
  const u = V.norm(up([sx(s) * Math.sin(a), -Math.cos(a), 0], s, ev));
  let f = V.norm(up([sx(s) * Math.cos(a), Math.sin(a), 0], s, ev));
  f = V.norm(V.rot(f, u, -sx(s) * (W_ER0 + (W_ER1 - W_ER0) * l)));      // outward rotation: hand rises toward the back
  const E = V.add(S, V.mul(u, UA)), Wr = V.add(E, V.mul(f, FA));
  const mid = V.mul(V.add(S, Wr), 0.5), pole = V.add(E, V.mul(V.norm(V.sub(E, mid)), 0.3));
  // palm toward the floor (+Z) made perpendicular to the forearm
  const n0 = [0, 0, 1], nW = V.norm(V.sub(n0, V.mul(f, V.dot(n0, f))));
  const W = { wrist: Wr, finger: f, normal: nW, pole };
  const L = (p, q) => p.map((x, i) => x + (q[i] - x) * w);
  // re-setting between T and W on the mat: the hands skim 3 cm above it instead of dragging through it
  const hop = [0, 0, -0.03 * Math.sin(Math.PI * w)];
  return { wrist: V.add(L(T.wrist, W.wrist), hop), finger: V.norm(L(T.finger, W.finger)), normal: V.norm(L(T.normal, W.normal)), pole: L(T.pole, W.pole) };
}
const r4 = a => a.map(x => +x.toFixed(4));
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(arm(s, t).wrist), finger: t => r4(arm(s, t).finger), normal: t => r4(arm(s, t).normal), poleUp: t => r4(arm(s, t).pole) });
const P = build(DUR, {
  pelvis: [-0.45, 0.141, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], t => 6 + CHEST * lift(t)]] },
  shoulders: { shift: t => r4(shiftAt(t)) },
  hands: { left: hand('left'), right: hand('right') },
  // r14fix: ankles 4 mm closer to the hips (hip-ankle 829.5 -> 825.6 mm < thigh + shin 826.5 mm), so the straight legs are reachable
  // (was clamped every frame: "脚踝按真实腿长限制"); feet stay on the mat, dorsum down.
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [0.083, 0.097, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [0.09, 0.5, -0.6] },
    right: { mode: 'free', frame: 'hips', ankle: [-0.083, 0.097, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [-0.09, 0.5, -0.6] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift });
export default {
  id: 'h-prone-w-raise', name: '俯卧 W 字上提', nameEn: 'Prone W Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'deltoids'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.85, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 520, cy: 540 },
  stillAt: 2.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.3, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.15, 0.8, 2.0, 3.3],
  qa: { pins: [], straight: [], allowContact: ['thighL|thighR', 'shinL|shinR'] },
};
