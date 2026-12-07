// h-prone-straight-leg-abduction 俯卧直腿外展 (Prone Straight-Leg Abduction) · fitness-r14-anti batch 24 (2026-12-06).
// Prone on the mat with forehead resting on stacked backs of hands (same prone trunk/forehead-on-hands base as
// h-prone-frog-heel-lift / t-prone-straight-leg-raise), both legs straight (knee >= 172 deg) and together with toes pointed
// down/back. Working right leg stays straight, lifts ~3 cm off the mat, sweeps outward ~30 deg hovering cleanly above the mat,
// holds 1.0 s, sweeps back together while hovering, and lowers back onto the mat. Resting left leg stays straight on the mat
// and the pelvis stays completely flat and still (zero roll/drift).
// Distinguish from: t-side-lying-straight-leg-abduction (side-lying vertical lift) and h-prone-alternating-leg-lift
// (prone alternating vertical leg raise without lateral abduction).
// Frame: head +X, body faces the floor (-Y), body left = -Z, body right = +Z.
// Loop 8.0 s (240 frames, 30 fps) = 2 identical 4.0 s reps of the right leg (unilateral, app mirrors for left):
// each rep: 0.00-0.25 rest flat, 0.25-0.60 lift ~3 cm, 0.60-1.40 sweep out 30 deg hovering, 1.40-2.40 hold 1.0 s,
// 2.40-3.25 sweep back hovering, 3.25-3.65 lower onto mat, 3.65-4.00 rest flat (f239 == f0 -> 0.000 mm loop).
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { bodyX } from './_fb4a-body.mjs';

const DUR = 8;
const D = Math.PI / 180;
export const CAL = {
  EXT: 2.2,      // right-leg lift off the mat (hip extension, deg) -> ~3 cm clean hover throughout sweep
  ABD: 30,       // right-leg outward lateral abduction parallel to the mat, deg
  LEGL: 0.8258,  // straight-leg hip->ankle length (0.7 mm under TH+SH=0.82651 -> knee ~175.5 deg, 0 reach-clamp warnings)
  LEGD: 0.15,    // resting leg pitch bias toward mat, deg (toes/foot rest flush at ~0-2 mm)
  PY: 0.137,     // prone pelvis height (same as h-prone-frog-heel-lift / t-prone-straight-leg-raise)
  HX: 0.175,     // stacked hands X directly under forehead
  WZ: -0.07,     // side-by-side wrists offset (left z = -0.07, right z = +0.07, fingers crossed over midline)
  HYL: 0.030,    // lower left hand height flush on mat
  HYR: 0.068,    // upper right hand stacked flush on left hand
  HEADX: -12,    // forehead resting flush on back of top hand (v5r2 head pitch, + = chin toward chest)
  FA: 6,         // finger slight forward angle, deg
  ELY: 0.047,    // elbow height resting on mat out to sides
};

const liftRep = t0 => [
  [t0, 0], [t0 + 0.25, 0], [t0 + 0.60, 1],
  [t0 + 3.25, 1], [t0 + 3.65, 0], [t0 + 4.00, 0],
];
const abdRep = t0 => [
  [t0, 0], [t0 + 0.60, 0], [t0 + 1.40, 1],
  [t0 + 2.40, 1], [t0 + 3.25, 0], [t0 + 4.00, 0],
];
const lift = keys([...liftRep(0), ...liftRep(4)], DUR);
const abd = keys([...abdRep(0), ...abdRep(4)], DUR);
const work = t => +(0.35 * lift(t) + 0.65 * abd(t)).toFixed(4);

const hips = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] };
const waist = [[[0, 0, 1], 6]];
const B = bodyX([-0.45, CAL.PY, 0], hips, waist);
const sz = s => (s === 'left' ? -1 : 1);

// Straight legs in hips-rest frame (s = +1 left, -1 right): lift about rest +X, then abduct about rest +Z (world -Y vertical)
// so the entire 30 deg lateral sweep maintains a constant ~3 cm hover height above the mat.
const HIP = s => [s * 0.0815, 0.9157, 0.0037];
const HIP_R = HIP(-1);
const ank0 = s => {
  const H = HIP(s), A = [s * 0.083, 0.093, 0.108];
  const d = A.map((x, i) => x - H[i]), n = Math.hypot(...d);
  return r4(H.map((x, i) => x + d[i] * CAL.LEGL / n));
};
const ANK_L = r4(rotAbout(ank0(1), HIP(1), [1, 0, 0], -CAL.LEGD));
const ANK_R0 = r4(rotAbout(ank0(-1), HIP_R, [1, 0, 0], -CAL.LEGD));
const ankR = t => {
  const lifted = rotAbout(ANK_R0, HIP_R, [1, 0, 0], CAL.EXT * lift(t));
  return r4(rotAbout(lifted, HIP_R, [0, 0, 1], -CAL.ABD * abd(t)));
};
const poleR = t => {
  const p1 = rotAbout([-0.09, 0.5, 0.6], HIP_R, [1, 0, 0], CAL.EXT * lift(t));
  return r4(rotAbout(p1, HIP_R, [0, 0, 1], -CAL.ABD * abd(t)));
};

// Foot orientation (world frame): prone pointed toes (-80 + LEGD about world Z), then lift about toW([1,0,0]), then abduct about toW([0,0,1]).
const qAx = (ax, d) => { const n = Math.hypot(...ax), h = d * Math.PI / 360, s = Math.sin(h) / n; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(h)]; };
const qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const toW = v => [v[1], -v[2], -v[0]];
const footQ = (ext, ab) => {
  let q = qAx([0, 0, 1], -80 + CAL.LEGD);
  if (ext) q = qMul(qAx(toW([1, 0, 0]), ext), q);
  if (ab) q = qMul(qAx(toW([0, 0, 1]), -ab), q);
  return q;
};
const qAxis = q => { const s = Math.hypot(q[0], q[1], q[2]); return s < 1e-9 ? [0, 0, 1] : r4([q[0] / s, q[1] / s, q[2] / s]); };
const qDeg = q => { const s = Math.hypot(q[0], q[1], q[2]); return +(2 * Math.atan2(s, q[3]) * 180 / Math.PI).toFixed(4); };
const QL = footQ(0, 0);

// Stacked hands under the forehead (world frame, identical arm construction to h-prone-frog-heel-lift)
const UA = 0.25678, FAL = 0.22805;
const fdir = s => { const r = CAL.FA * D; return [+Math.sin(r).toFixed(4), 0, +(-sz(s) * Math.cos(r)).toFixed(4)]; };
const wristW = (s, y) => [CAL.HX, y, -sz(s) * CAL.WZ];
function elbowPole(s, W) {
  const S = B.shoulder(s), u0 = W.map((x, i) => x - S[i]), d = Math.hypot(...u0), u = u0.map(x => x / d);
  const ap = (UA * UA - FAL * FAL + d * d) / (2 * d), h = Math.sqrt(UA * UA - ap * ap);
  const c = [-u[2], 0, u[0]], cn = Math.hypot(...c), e1 = c.map(x => x / cn);
  const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
  let best = null;
  for (let k = 0; k < 720; k++) {
    const t = k * Math.PI / 360, n = e1.map((x, i) => x * Math.cos(t) + e2[i] * Math.sin(t));
    const E = S.map((x, i) => x + u[i] * ap + n[i] * h);
    if (Math.abs(E[1] - CAL.ELY) > 0.006) continue;
    if (!best || sz(s) * E[2] > sz(s) * best.E[2]) best = { E, n };
  }
  return r4(best.E.map((x, i) => x + best.n[i] * 0.3));
}
const hand = (s, y) => {
  const W = wristW(s, y);
  return { mode: 'free', frame: 'world', wrist: W, finger: fdir(s), normal: [0, -1, 0], pole: elbowPole(s, W) };
};

const P = build(DUR, {
  pelvis: [-0.45, CAL.PY, 0],
  hips,
  chest: { waist },
  hands: { left: hand('left', CAL.HYL), right: hand('right', CAL.HYR) },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: ANK_L, rot: [[qAxis(QL), qDeg(QL)]], poleLow: [0.09, 0.5, 0.6] },
    right: {
      mode: 'free', frame: 'hips', ankle: ankR,
      rot: [[t => qAxis(footQ(CAL.EXT * lift(t), CAL.ABD * abd(t))), t => qDeg(footQ(CAL.EXT * lift(t), CAL.ABD * abd(t)))]],
      poleLow: poleR,
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift, abd, work });

const flat = () => SHAPES.flat;

export default {
  id: 'h-prone-straight-leg-abduction',
  name: '俯卧直腿外展',
  nameEn: 'Prone Straight-Leg Abduction',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, () => [CAL.HEADX, 0, 0]), hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['glute-med', 'glute-max', 'hip-abductors'], side: 'right', pulseTrack: 'work', pulseBase: 0.3 },
  camera: {
    dir: [-0.85, 0.62, 0.72],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'pelvis', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle', 'leftToe', 'rightToe'],
    pad: 0.14, k: 0.92, drift: 0, at: 1.9, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 640, cx: 512, cy: 560 },
  stillAt: 1.9,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm', 'leftToe'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.56, 0, 0.06], size: [1.96, 1.18, 0.006] }],
  keyFrames: [0.10, 0.60, 1.90, 3.85],
  qa: {
    pins: [],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
    allowContact: ['head|handR', 'handL|handR', 'thighL|thighR'],
  },
};
