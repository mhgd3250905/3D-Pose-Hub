// h-prone-frog-heel-lift 俯卧蛙腿抬膝 (Prone Frog Heel Squeeze Lift) · fitness-r14 batch 11 (2026-12-06, sandbox draft, Hark).
// Prone on the mat, the hands stacked under the head with the forehead resting on the crossed wrists / forearms (arms as
// t-prone-straight-leg-raise, wrists shifted toward the feet and across so the forehead lands on the crossed forearms, not the
// hands). Both knees bend about 90 deg and open out wide, the heels press together over the midline (soles facing each other, toes
// up). Squeezing the glutes, both thighs lift together a few cm off the mat (hip extension in external rotation), 1 s pause, slow
// lower; the heels stay pressed together. Pelvis (hip bones) stays on the mat.
// Frame of t-prone-t-w: head +X, body faces the floor (-Y), body left = -Z. Loop 7 s = 2 reps: 0.3 rest, 1.0 up, 1.0 hold, 1.2 down.
// Closed form (world): thigh = hip + TH along (-cos(OUT)cos(e), sin(e), side*sin(OUT)cos(e)), e = E0 + LIFT * p(t); heel point on
// the midline (|z| = HZ) at HX behind the knee line, ankle placed SH from the knee.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { add, bodyX, TH, SH } from './_fb4a-body.mjs';
const DUR = 7, D = Math.PI / 180;
export const CAL = { OUT: 32, E0: -10.5, LIFT: 9, HZ: 0.085, AXB: 0.15, PY: 0.137, HX: 0.205, WZ: -0.07, HYL: 0.032, HYR: 0.076, HEADX: -21, FA: 6, ELY: 0.050 };
const rep = t0 => [[t0, 0], [t0 + 0.3, 0], [t0 + 1.3, 1], [t0 + 2.3, 1], [t0 + 3.5, 0]];
const lift = keys([...rep(0), ...rep(3.5)], DUR);
const hips = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] };
const waist = [[[0, 0, 1], 6]];
const B = bodyX([-0.45, CAL.PY, 0], hips, waist);
const sz = s => (s === 'left' ? -1 : 1);
export const legAt = (s, p) => {
  const H = B.hip(s), e = (CAL.E0 + CAL.LIFT * p) * D, o = CAL.OUT * D;
  const K = add(H, [-Math.cos(o) * Math.cos(e) * TH, Math.sin(e) * TH, sz(s) * Math.sin(o) * Math.cos(e) * TH]);
  const dz = Math.abs(K[2]) - CAL.HZ, ax = K[0] - CAL.AXB;
  const A = [ax, K[1] + Math.sqrt(SH * SH - dz * dz - (K[0] - ax) ** 2), sz(s) * CAL.HZ];
  return { H, K, A };
};
// foot: rest toes +Z, sole -Y; turn so the toes point up (+Y) and the sole faces the midline (left foot sole -> +Z, right -> -Z)
const footRot = s => (s === 'left' ? [[[1, 0, 0], -90]] : [[[1, 0, 0], -90], [[0, 1, 0], 180]]);
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(legAt(s, lift(t)).A), rot: footRot(s),
  pole: t => { const L = legAt(s, lift(t)); return r4(add(L.K, [-0.1, -0.4, sz(s) * 0.4])); } });
// stacked forearms under the forehead (world; t-prone-straight-leg-raise arm construction): wrists crossed over the midline
// (left wrist toward the body right, right wrist toward the body left), palms down, the left forearm under, the right on top
const UA = 0.25678, FAL = 0.22805;
const fdir = s => { const r = CAL.FA * D; return [+Math.sin(r).toFixed(4), 0, +(-sz(s) * Math.cos(r)).toFixed(4)]; };
const wristW = (s, y) => [CAL.HX, y, -sz(s) * CAL.WZ];
function elbowPole(s, W) {
  const S = B.shoulder(s), u0 = W.map((x, i) => x - S[i]), d = Math.hypot(...u0), u = u0.map(x => x / d);
  const ap = (UA * UA - FAL * FAL + d * d) / (2 * d), h = Math.sqrt(UA * UA - ap * ap);
  const c = [-u[2], 0, u[0]], cn = Math.hypot(...c), e1 = c.map(x => x / cn);
  const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
  let best = null;
  for (let k = 0; k < 720; k++) { const t = k * Math.PI / 360, n = e1.map((x, i) => x * Math.cos(t) + e2[i] * Math.sin(t));
    const E = S.map((x, i) => x + u[i] * ap + n[i] * h); if (Math.abs(E[1] - CAL.ELY) > 0.006) continue;
    if (!best || sz(s) * E[2] > sz(s) * best.E[2]) best = { E, n }; }
  return r4(best.E.map((x, i) => x + best.n[i] * 0.3));
}
const hand = (s, y) => { const W = wristW(s, y); return { mode: 'free', frame: 'world', wrist: W, finger: fdir(s), normal: [0, -1, 0], pole: elbowPole(s, W) }; };
const P = build(DUR, {
  pelvis: [-0.45, CAL.PY, 0], hips, chest: { waist },
  hands: { left: hand('left', CAL.HYL), right: hand('right', CAL.HYR) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });
export default {
  id: 'h-prone-frog-heel-lift', name: '俯卧蛙腿抬膝', nameEn: 'Prone Frog Heel Squeeze Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { headFlexDeg: CAL.HEADX },
  highlight: { groups: ['glute-max', 'hip-rotators'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.8, 0.7, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.12, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 640, cx: 512, cy: 560 },
  stillAt: 2.0,
  props: [{ type: 'mat', at: [-0.5, 0, 0], size: [1.83, 0.9, 0.006] }],
  keyFrames: [0.15, 1.3, 2.0, 3.0],
  qa: { pins: [], straight: [], allowContact: ['footL|footR', 'head|handR', 'handL|handR'] },
};
