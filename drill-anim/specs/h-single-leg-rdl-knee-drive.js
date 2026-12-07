// h-single-leg-rdl-knee-drive 单腿前倾接提膝 (Single-Leg RDL to Knee Drive) · fitness-r14 lane 2 (Hark 第二路 hark-r31, 2026-12-06, sandbox draft).
// Stand tall on both feet, arms hanging. Shift onto one foot; the other leg stays straight and rises behind while the upper body tips
// forward (flat back) to near horizontal, the standing knee softly bent and the arms hanging straight down under the shoulders. Rise
// back up and, in the same motion, swing the back leg through and drive that knee up in front until the thigh is horizontal; stand on
// one foot for 1 s, then lower the foot beside the other. Loop 10 s = 2 reps (right leg moves 0-5 s, left leg 5-10 s); in training one
// side is done for all its sets before switching (between reps the foot does not touch down, see the v3 text).
// Per 5 s half: shift 0.10-0.50, foot off + hinge 0.40-1.70, bottom 1.70-2.10, rise + swing through 2.10-3.10, knee-drive hold
// 3.10-4.10, foot down 4.10-4.75, weight back 4.20-4.90.
// Frame: facing +Z, head +Y, body left +X. No solver: the hips only tip about X (square, never rolled out); the standing ankle is pinned
// and the pelvis height is closed form (standing hip-ankle distance = a KS(t)-deg knee); the moving leg is built from world thigh
// angle + knee flexion at its hip, so its length is exact; its knee pole lies in its own swing plane in front of the kneecap.
import { build, keys, sg, armDir, armWrist, restPtW, REST, TH, SH } from './_home-armfix-r1.mjs';
const DUR = 10, HALF = 5, D = Math.PI / 180;
const FX = 0.10, AY = 0.0842, HD = 8, LEAN = 74, KHINGE = 160, SHIFT = 0.02, ABD = 3.5, AR = 0.4842;
// lowest shoe point below the ankle (m) vs floor-mode pitch 0..90 deg (toes down), read from the V5 shoe vertices (engine footPts)
const MN = [-0.084, -0.08752, -0.09121, -0.09487, -0.09851, -0.10213, -0.10573, -0.10929, -0.11282, -0.11642, -0.12006, -0.12366, -0.12723, -0.13075, -0.13424, -0.13769, -0.14109, -0.14445, -0.14777, -0.15104, -0.15427, -0.15744, -0.16058, -0.16366, -0.16669, -0.16969, -0.17264, -0.17553, -0.17837, -0.18116, -0.18389, -0.18657, -0.18919, -0.19175, -0.19425, -0.19669, -0.19908, -0.2014, -0.20366, -0.20586, -0.208, -0.21007, -0.21208, -0.21402, -0.2159, -0.21772, -0.21947, -0.22115, -0.22276, -0.22431, -0.22578, -0.22719, -0.22853, -0.2298, -0.231, -0.23213, -0.23319, -0.23417, -0.23509, -0.23594, -0.23671, -0.23741, -0.23804, -0.23859, -0.23909, -0.23952, -0.23987, -0.24016, -0.24037, -0.24051, -0.24057, -0.24056, -0.24048, -0.24032, -0.24009, -0.23979, -0.23942, -0.23897, -0.23845, -0.23785, -0.23719, -0.23645, -0.23564, -0.23476, -0.2338, -0.23285, -0.23186, -0.2308, -0.22972, -0.2287, -0.2276];
const mnAt = p => { const i = Math.min(89, Math.max(0, Math.floor(p))), f = Math.min(1, Math.max(0, p - i)); return MN[i] + (MN[i + 1] - MN[i]) * f; };
const LSof = k => Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(k * D));
const u = t => ((t % HALF) + HALF) % HALF;
const side = t => (((t % DUR) + DUR) % DUR) < HALF ? 'right' : 'left';
const other = s => s === 'right' ? 'left' : 'right';
const K = pts => { const f = keys(pts, HALF); return t => f(u(t)); };
const shift = K([[0, 0], [0.05, 0], [0.40, 1], [4.75, 1], [4.98, 0]]);
const hinge = K([[0, 0], [0.40, 0], [1.70, 1], [2.10, 1], [3.10, 0]]);
const off = K([[0, 0], [0.40, 0], [0.70, 1], [4.20, 1], [4.75, 0]]);            // 0 = both feet down (pelvis height also limited by the moving leg)
const lean = t => 3 + (LEAN - 3) * hinge(t);
const ks = t => 176 - (176 - KHINGE) * hinge(t);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const standAnkle = s => [sg(s) * FX, AY, 0];
// moving thigh angle from world vertical (+ forward) and knee flexion, piecewise over the half
function legAng(t) {
  const q = u(t), e = (a, b) => { const x = Math.min(1, Math.max(0, (q - a) / (b - a))); return (1 - Math.cos(Math.PI * x)) / 2; };
  const BACK = -(LEAN - 4), DA = 88, DK = 92, M = match(side(t));
  if (q < 2.10) { const h = hinge(t); return { a: M.a0 + (BACK - M.a0) * h, k: 4, b: M.b0 + (BB - M.b0) * h }; }
  if (q < 3.10) { const s = e(2.10, 3.10), sk = e(2.10, 2.75); return { a: BACK + (DA - BACK) * s, k: 4 + (DK - 4) * sk, b: BB + ABD * Math.sin(Math.PI * s) }; }
  if (q < 4.10) return { a: DA, k: DK, b: BB };
  const s = e(4.10, 4.75); return { a: DA + (M.a1 - DA) * s, k: DK + (4 - DK) * s, b: BB + (M.b1 - BB) * s };
}
const hipW = (t, P, s) => restPtW(hipsAt(t), P, REST.hip(s));
const pyReach = (t, P, s, A, L) => { const H = hipW(t, P, s), dx = H[0] - A[0], dz = H[2] - A[2]; return A[1] - H[1] + Math.sqrt(L * L - dx * dx - dz * dz); };
function pelvisAt(t) {
  const s = side(t), o = other(s), px = -sg(s) * SHIFT * shift(t), pz = -0.10 * hinge(t), P = [px, 0, pz];
  const pyS = pyReach(t, P, o, standAnkle(o), LSof(ks(t))), pyM = pyReach(t, P, s, standAnkle(s), LSof(176));
  return [px, pyS - (1 - off(t)) * Math.max(0, pyS - pyM), pz];                  // both feet down: neither straight leg over-reaches
}
const BB = 1.3, MC = {};
function fitAng(t, s) {
  const H = hipW(t, pelvisAt(t), s), F = standAnkle(s), b = Math.asin((F[0] - H[0]) * sg(s) / (TH + SH)), dz = (F[2] - H[2]) / Math.cos(b);
  let lo = -40, hi = 40; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, z = TH * Math.sin(m * D) + SH * Math.sin((m - 4) * D); if (z < dz) lo = m; else hi = m; }
  return { a: (lo + hi) / 2, b: b / D };
}
function match(s) { if (!MC[s]) { MC[s] = { a0: 0, b0: BB, a1: 0, b1: BB }; const t0 = s === 'right' ? 0 : HALF, A = fitAng(t0 + 0.40, s), B = fitAng(t0 + 4.75, s);
  MC[s] = { a0: A.a, b0: A.b, a1: B.a, b1: B.b }; } return MC[s]; }
function rawAnkle(t, s) {
  const { a, k, b: bd } = legAng(t), H = hipW(t, pelvisAt(t), s), b = sg(s) * bd * D;
  const f = a * D, g = (a - k) * D;
  const Kn = [H[0] + Math.sin(b) * TH, H[1] - Math.cos(f) * TH * Math.cos(b), H[2] + Math.sin(f) * TH * Math.cos(b)];
  const An = [Kn[0] + Math.sin(b) * SH, Kn[1] - Math.cos(g) * SH * Math.cos(b), Kn[2] + Math.sin(g) * SH * Math.cos(b)];
  return { H, Kn, An, f };
}
// floor phases: the moving ankle is pinned on its floor spot and blends to the leg-angle ankle as the foot comes off
function movAnkle(t) { const s = side(t), q = u(t); return q <= 0.40 || q >= 4.75 ? standAnkle(s) : rawAnkle(t, s).An; }
// toes pulled up 18 deg from square-to-shin (heel pushes back while the leg is behind), floor-flat on the floor and at the knee drive
const pitchAt = t => { const q = u(t); if (q <= 0.40 || q >= 4.75) return 0; const { a, k } = legAng(t); return Math.min(88, Math.max(0, -(a - k) - 18)); };
const foot = s => ({
  mode: 'floor',
  at: t => { if (side(t) !== s) return [sg(s) * FX, 0]; const A = movAnkle(t); return [+A[0].toFixed(5), +A[2].toFixed(5)]; },
  lift: t => side(t) === s ? +Math.max(0, movAnkle(t)[1] + mnAt(pitchAt(t))).toFixed(5) : 0,
  heading: sg(s) * HD,
  pitch: t => side(t) === s ? +pitchAt(t).toFixed(3) : 0,
  pole: t => {
    if (side(t) !== s) return [+(sg(s) * FX + sg(s) * 2 * Math.sin(HD * D)).toFixed(4), 0.5, +(2 * Math.cos(HD * D)).toFixed(4)];
    const r = rawAnkle(t, s), n = [0, Math.sin(r.f), Math.cos(r.f)];
    return [+r.Kn[0].toFixed(4), +(r.Kn[1] + 2 * n[1]).toFixed(4), +(r.Kn[2] + 2 * n[2]).toFixed(4)];
  },
});
const phi = t => lean(t) + 3;                                                     // arms hang straight down (world) under the shoulders
const hand = s => ({
  mode: 'free', frame: 'chest',
  wrist: t => armWrist(s, phi(t), 12, AR), finger: t => armDir(s, phi(t), 12), normal: [-sg(s), 0, 0.1],
  poleUp: [sg(s) * 0.3, 1.0, -0.5],
});
const drive = t => { const q = u(t); return q < 2.1 ? 0 : q < 3.1 ? (q - 2.1) : q < 4.1 ? 1 : Math.max(0, 1 - (q - 4.1) / 0.65); };
const P = build(DUR, {
  pelvis: pelvisAt, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: t => Math.max(hinge(t), drive(t)) });
export default {
  id: 'h-single-leg-rdl-knee-drive', name: '单腿前倾接提膝', nameEn: 'Single-Leg RDL to Knee Drive',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glute-max', 'hip-flexors'], side: 'both', pulseTrack: 'work', pulseBase: 0.3 },
  camera: { dir: [-0.85, 0.12, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.13, k: 1, at: 1.9, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 515 }, props: [], stillAt: 1.9,
  keyFrames: [0, 1.9, 3.6, 6.9, 8.6],
  qa: { pins: [], straight: [], allowContact: [] },
};
