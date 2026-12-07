// h-squat-side-leg-raise 深蹲接侧抬腿 (Squat to Side Leg Raise) · fitness-r14 batch 14 (Hark 第 27 批, 2026-12-06, sandbox draft).
// Feet about shoulder-width (toes a little out), arms raised straight in front at shoulder height. Squat until the thighs are about
// level, stand back up, and as the body comes up shift the weight onto one foot and raise the other leg straight out to the side
// (~35 deg), lower it back to the floor, then squat again and raise the other leg. Loop 6 s = 2 reps (right leg, then left leg).
// Per 3 s half: down 0.10-0.95, bottom 0.95-1.15, up 1.15-1.80 (weight shifts 1.45-1.85), raise 1.80-2.25, hold 2.25-2.45,
// lower 2.45-2.85, weight back 2.65-3.00.
// Frame: facing +Z, head +Y, body left +X. No solver: the pelvis is placed in closed form - its height is the highest at which every
// foot on the floor is within reach of a KS-deg knee (squat depth subtracted on top), so the floor legs never over-stretch; the raised
// leg's ankle is put on a straight-leg (KS) reach from its own hip. Knee poles are fixed world points far ahead along each foot (as
// h-squat-lfx1), so the knees track over the toes.
import { build, keys, sg, armDir, armWrist, restPtW, REST, TH, SH } from './_home-armfix-r1.mjs';
const DUR = 6, HALF = 3, D = Math.PI / 180;
const FX = 0.135, AY = 0.0842, HD = 15, KS = 176, RAISE = 35, DX = 0.10, LEAN = 36, DEPTH = 0.30, PZB = -0.13;
const LS = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(KS * D));
const u = t => ((t % HALF) + HALF) % HALF;
const liftSide = t => (((t % DUR) + DUR) % DUR) < HALF ? 'right' : 'left';
const K = pts => { const f = keys(pts, HALF); return t => f(u(t)); };
const sq = K([[0, 0], [0.10, 0], [0.95, 1], [1.15, 1], [1.80, 0]]);
const shift = K([[0, 0], [1.45, 0], [1.85, 1], [2.65, 1], [3.0 - 1e-6, 0]]);
const raise = K([[0, 0], [1.80, 0], [2.25, 1], [2.45, 1], [2.85, 0]]);
const lean = t => 3 + (LEAN - 3) * sq(t);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const stanceSign = t => liftSide(t) === 'right' ? 1 : -1;   // weight goes to the standing foot
const floorAnkle = s => [sg(s) * FX, AY, 0];
const off = (t, s) => { const h = hipsAt(t); return restPtW(h, [0, 0, 0], REST.hip(s)); };
const lifted = (t, s) => liftSide(t) === s && raise(t) > 1e-4;
function pelvisAt(t) {
  const px = stanceSign(t) * DX * shift(t), pz = PZB * sq(t);
  let py = 9;
  for (const s of ['left', 'right']) {
    if (lifted(t, s)) continue;
    const o = off(t, s), A = floorAnkle(s), dx = px + o[0] - A[0], dz = pz + o[2] - A[2];
    py = Math.min(py, A[1] - o[1] + Math.sqrt(LS * LS - dx * dx - dz * dz));
  }
  return [px, py - DEPTH * sq(t), pz];
}
// raised leg: ankle on a KS reach from its hip, swung from the floor angle a0 (where the foot left the floor) to RAISE deg
function liftAnkle(t, s) {
  const P = pelvisAt(t), H = restPtW(hipsAt(t), P, REST.hip(s)), A0 = floorAnkle(s);
  const a0 = Math.atan2(sg(s) * (A0[0] - H[0]), H[1] - A0[1]) / D, a = a0 + (RAISE - a0) * raise(t);
  return [H[0] + sg(s) * LS * Math.sin(a * D), H[1] - LS * Math.cos(a * D), H[2]];
}
const foot = s => ({
  mode: 'floor',
  at: t => { if (!lifted(t, s)) return [sg(s) * FX, 0]; const A = liftAnkle(t, s); return [+A[0].toFixed(5), +A[2].toFixed(5)]; },
  lift: t => lifted(t, s) ? +Math.max(0, liftAnkle(t, s)[1] - AY).toFixed(5) : 0,
  heading: sg(s) * HD, pitch: 0,
  pole: [+(sg(s) * (FX + 2 * Math.sin(HD * D))).toFixed(4), 0.5, +(2 * Math.cos(HD * D)).toFixed(4)],
});
const AR = 0.4842, phi = t => 88 + lean(t);
const hand = s => ({
  mode: 'free', frame: 'chest',
  wrist: t => armWrist(s, phi(t), 4, AR), finger: t => armDir(s, phi(t), 4), normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.39, 1.05, -0.32],
});
const P = build(DUR, {
  pelvis: pelvisAt, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: t => Math.max(sq(t), raise(t)) });
export default {
  id: 'h-squat-side-leg-raise', name: '深蹲接侧抬腿', nameEn: 'Squat to Side Leg Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-abductors'], side: 'both', pulseTrack: 'work', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.13, k: 1, at: 2.35, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 2.35,
  keyFrames: [0, 1.05, 2.35, 4.05],
  qa: { pins: [], straight: [], allowContact: [] },
};
