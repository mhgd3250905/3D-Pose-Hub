// h-lateral-lunge-knee-drive 侧弓步接提膝 (Lateral Lunge to Knee Drive) · fitness-r14 lane 2 (Hark 第二路 hark-r29, 2026-12-06, sandbox draft).
// Stand with the feet close together, arms straight in front at shoulder height. One foot steps wide out to the side, the hips sit back
// and down over that foot (that knee bends, the other leg stays straight), then push off that foot back to the middle and, without
// putting it down, drive the same knee straight up in front to hip height; stand on one foot for 1 s, then lower the foot back beside
// the other. Loop 10 s = 2 reps (right side 0-5 s, left side 5-10 s); in training one side is done for all its sets before switching.
// Per 5 s half: step out 0.20-0.85, sit into the lunge 0.50-1.70, bottom 1.70-2.10, push back 2.10-2.95 (foot leaves the floor 2.25),
// knee drive up 2.25-3.20, single-leg hold 3.20-4.20, foot down 4.20-4.85.
// Frame: facing +Z, head +Y, body left +X. No solver: the pelvis height is closed form - the highest at which every ankle of the
// moving foot and the standing foot is within reach of a KS-deg knee - so the straight leg is never over-stretched and the lunge
// knee bends by itself. Knee poles are world points far ahead along each foot (as h-squat-side-leg-raise), raised for the knee drive.
import { build, keys, sg, armDir, armWrist, restPtW, REST, TH, SH } from './_home-armfix-r1.mjs';
const DUR = 10, HALF = 5, D = Math.PI / 180;
const FX = 0.10, AY = 0.0842, HD = 10, KS = 176, XO = 0.86, PXL = 0.58, MID = 0.38, PZL = -0.09, LEAN = 30, SHIFT = 0.05;
const LS = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(KS * D));
const u = t => ((t % HALF) + HALF) % HALF;
const side = t => (((t % DUR) + DUR) % DUR) < HALF ? 'right' : 'left';
const K = pts => { const f = keys(pts, HALF); return t => f(u(t)); };
const step = K([[0, 0], [0.20, 0], [0.80, 1], [2.60, 1], [2.60 + 1e-6, 1]]);         // moving foot out (airborne 0.2-0.8)
const wide = K([[0, 0], [0.20, 0], [0.80, 1], [2.60, 1], [3.30, 0]]);                // pelvis between the feet while they are wide
const lunge = K([[0, 0], [0.80, 0], [1.80, 1], [2.15, 1], [2.60, 0]]);
const lift = K([[0, 0], [2.60, 0], [3.35, 1], [4.35, 1], [4.90, 0]]);                // foot off the floor -> knee drive pose
const down = K([[0, 0], [4.35, 0], [4.90, 1], [5 - 1e-6, 1]]);                       // drive pose -> beside the other foot
const shift = K([[0, 0], [2.60, 0], [3.30, 1], [4.40, 1], [4.95, 0]]);               // weight over the standing foot
const lean = t => 3 + (LEAN - 3) * lunge(t) + 3 * lift(t) * (1 - down(t));
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
// moving foot ankle when it is on / near the floor (step out arc)
function floorPos(t, s) {
  const p = u(t) < 0.80 ? step(t) : 1, x = sg(s) * (FX + (XO - FX) * p);
  const y = AY + (u(t) > 0.2 && u(t) < 0.80 ? 0.05 * Math.sin(Math.PI * (u(t) - 0.2) / 0.60) : 0);
  return [x, y, 0];
}
const standAnkle = s => [sg(s) * FX, AY, 0];
const off = (t, s) => restPtW(hipsAt(t), [0, 0, 0], REST.hip(s));
function pyFor(t, px, pz, ankles) {
  let py = 9;
  for (const [s, A] of ankles) { const o = off(t, s), dx = px + o[0] - A[0], dz = pz + o[2] - A[2]; py = Math.min(py, A[1] - o[1] + Math.sqrt(LS * LS - dx * dx - dz * dz)); }
  return py;
}
const pxz = t => { const s = side(t); return [sg(s) * (MID * wide(t) + (PXL - MID) * lunge(t)) - sg(s) * SHIFT * shift(t), PZL * lunge(t)]; };
// knee drive pose: thigh forward to horizontal, shin hanging straight down from the knee (ankle slightly behind the knee)
function drivePos(t, s) {
  const [px, pz] = pxz(t), o = side(t) === 'right' ? 'left' : 'right';
  const py = pyFor(t, px, pz, [[o, standAnkle(o)]]), H = restPtW(hipsAt(t), [px, py, pz], REST.hip(s));
  return [H[0], H[1] - SH * Math.cos(6 * D), H[2] + TH - SH * Math.sin(6 * D)];
}
function movAnkle(t) {
  const s = side(t), q = u(t);
  if (q < 2.60) return floorPos(t, s);
  const Dp = drivePos(t, s);
  if (q < 4.35) {
    const e = lift(t), F = floorPos(t, s), arc = 0.06 * Math.sin(Math.PI * e);
    return [F[0] + (Dp[0] - F[0]) * e, F[1] + (Dp[1] - F[1]) * e + arc, F[2] + (Dp[2] - F[2]) * e];
  }
  const e = down(t), F = standAnkle(s);
  return [Dp[0] + (F[0] - Dp[0]) * e, Dp[1] + (F[1] - Dp[1]) * e, Dp[2] + (F[2] - Dp[2]) * e];
}
function pelvisAt(t) {
  const s = side(t), o = s === 'right' ? 'left' : 'right', [px, pz] = pxz(t);
  return [px, pyFor(t, px, pz, [[o, standAnkle(o)], [s, movAnkle(t)]]), pz];
}
const drive = t => lift(t) * (1 - down(t));
const foot = s => ({
  mode: 'floor',
  at: t => { if (side(t) !== s) return [sg(s) * FX, 0]; const A = movAnkle(t); return [+A[0].toFixed(5), +A[2].toFixed(5)]; },
  lift: t => side(t) === s ? +Math.max(0, movAnkle(t)[1] - AY).toFixed(5) : 0,
  heading: sg(s) * HD,
  pitch: t => side(t) === s ? +(-8 * drive(t)).toFixed(3) : 0,
  pole: t => { const d = side(t) === s ? drive(t) : 0, x = side(t) === s ? movAnkle(t)[0] : sg(s) * FX;
    return [+(x + sg(s) * 2 * Math.sin(HD * D) * (1 - d)).toFixed(4), +(0.5 + 0.7 * d).toFixed(4), +(2 * Math.cos(HD * D)).toFixed(4)]; },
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
}, { work: t => Math.max(lunge(t), drive(t)) });
export default {
  id: 'h-lateral-lunge-knee-drive', name: '侧弓步接提膝', nameEn: 'Lateral Lunge to Knee Drive',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'adductors', 'hip-flexors'], side: 'both', pulseTrack: 'work', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.13, k: 1, at: 3.8, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 515 }, props: [], stillAt: 3.8,
  keyFrames: [0, 1.9, 3.8, 6.9, 8.8],
  qa: { pins: [], straight: [], allowContact: [] },
};
