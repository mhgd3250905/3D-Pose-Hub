// t-prone-straight-leg-raise 趴姿直腿后踢 (prone straight-leg hip extension, hands stacked under the forehead)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-prone-straight-leg-raise.md.
// 开哥 2026-11-27 22:00：俯卧，双手叠放垫在额头下，双腿伸直绷脚背；膝伸直（不锁死），臀和腿后侧发力把一条腿直腿抬起，抬到胯骨快要离地
// 为止（实际十几厘米，不要夸张高度），顶点停 1 秒，慢放；胯骨贴地；每侧 8 次。
// NOT n-prone-hip-ext (俯卧屈膝抬腿: right knee bent 90 deg, palms beside the chest) -- a new id, nothing of it is changed.
// Frame of t-prone-t-w / w-prone-swimmer: head +X, body faces the floor (-Y), body left = -Z; pelvis, waist and the long left leg
// are t-prone-t-w's (v3 rig). Legs: both straight, toes pointed (foot -80 deg about world Z as t-prone-t-w); the right leg is
// a rigid straight leg turned about the hub v3 rest right hip (motion.getMetrics().joints.rightHip) by EXT deg of hip extension
// (rest +X axis, + = toward the back = up) on an exact arc (per-frame tracks, home-anim build), the foot turns with it.
// Arms (world frame, measured on the t-prone-t-w body: head pivot (0.127, 0.186, 0), forehead/face lowest skin ~66 mm above the
// mat with the neck neutral): elbows out to the sides on the mat, forearms angled in, both palms down; the LEFT hand flat on the
// mat, the RIGHT hand on top of it (fingers crossed over: left fingers toward the body right, right fingers toward the body left),
// the forehead resting on the back of the top hand. Pelvis (hip bones) stays on the mat; no lumbar arch (waist as t-prone-t-w).
// Loop 8 s = 2 reps of the right leg (the App mirrors for the left): each 0.3 s rest, 1.0 s up, 1.0 s hold, 1.5 s slow lower, 0.2 s.
// 开哥 2026-11-27 23:43 看 c9c872e 样片：改成分腿俯卧——双腿先大幅张开（每条腿外展 SPLIT deg，绕 hub v3 静止髋、身体前后轴转），在张开的位置
// 把右腿直腿往上抬（髋后伸 EXT deg，转轴 = 垂直于张开的腿、平行于垫子），胯骨贴地，顶点停 1 秒慢放。脚随腿转（整只脚的朝向逐帧合成一个
// 轴角，世界坐标）。垫子加宽到 1.5 m，张开的双脚仍在垫上。
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 8;
const EXT = 9;                      // top hip extension of the right leg, deg (ankle rise ~ 12-14 cm)
const SPLIT = 38;                   // abduction of each leg (split prone), deg; AAOS 45 / V5 ROM hard 60
const rep = t0 => [[t0, 0], [t0 + 0.3, 0], [t0 + 1.3, 1], [t0 + 2.3, 1], [t0 + 3.8, 0]];
const lift = keys([...rep(0), ...rep(4)], DUR);
const HIP_R = [-0.0815, 0.9157, 0.0037];                  // v3 rig rest right hip
// t-prone-t-w ankle (hips frame, rest coords) pulled in to 0.8255 m from the hip (the hub clamps 0.829 to the leg length and warns)
const LEGL = 0.8255, ank0 = s => { const H = [s * 0.0815, 0.9157, 0.0037], A = [s * 0.083, 0.093, 0.108], d = A.map((x, i) => x - H[i]), n = Math.hypot(...d);
  return r4(H.map((x, i) => x + d[i] * LEGL / n)); };
// sandbox V5 floor fit: pelvis 4 mm lower than t-prone-t-w (belly 4 mm above the mat) and both legs turned 0.3 deg toward the mat
// (toe tips ~0 mm; the straight V5 thighs still clear the mat by ~27 mm while the shins rest on it, as in t-prone-t-w)
const LEGD = 0.3, PY = 0.137;
const ANK_R = r4(rotAbout(ank0(-1), [-0.0815, 0.9157, 0.0037], [1, 0, 0], -LEGD)), ANK_L = r4(rotAbout(ank0(1), [0.0815, 0.9157, 0.0037], [1, 0, 0], -LEGD));
// split: each straight leg turned out about the rest front axis (+Z) through its hip (right leg -> -X, left -> +X)
const HIP_L = [0.0815, 0.9157, 0.0037];
const ANK_RS = r4(rotAbout(ANK_R, HIP_R, [0, 0, 1], -SPLIT)), ANK_LS = r4(rotAbout(ANK_L, HIP_L, [0, 0, 1], SPLIT));
// lift axis: across the split leg, parallel to the mat (front x leg); + EXT = thigh up off the mat (hip extension)
const legR = ANK_RS.map((x, i) => x - HIP_R[i]), xR = [0 * legR[2] - 1 * legR[1], 1 * legR[0] - 0 * legR[2], 0], nxR = Math.hypot(...xR);
const LIFT_AX = xR.map(x => x / nxR);
const ankR = t => r4(rotAbout(ANK_RS, HIP_R, LIFT_AX, EXT * lift(t)));
// foot orientation (world frame; rest X -> world -Z, rest Y -> world +X, rest Z -> world -Y): the prone pointed foot (world Z, -80 +
// LEGD), then the split (rest Z = world -Y), then the lift (LIFT_AX in world), composed into one axis-angle per frame
const qAx = (ax, d) => { const n = Math.hypot(...ax), h = d * Math.PI / 360, s = Math.sin(h) / n; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(h)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const toW = v => [v[1], -v[2], -v[0]];   // rest-frame vector -> world (hips up = world +X, front = world -Y)
const footQ = (sideSign, ext) => { let q = qAx([0, 0, 1], -80 + LEGD); q = qMul(qAx(toW([0, 0, 1]), sideSign * SPLIT), q);
  if (ext) q = qMul(qAx(toW(LIFT_AX), ext), q); return q; };
const qAxis = q => { const s = Math.hypot(q[0], q[1], q[2]); return s < 1e-9 ? [0, 0, 1] : r4([q[0] / s, q[1] / s, q[2] / s]); };
const qDeg = q => { const s = Math.hypot(q[0], q[1], q[2]); return +(2 * Math.atan2(s, q[3]) * 180 / Math.PI).toFixed(4); };
const QL = footQ(1, 0);
// stacked hands under the forehead (world): wrists side by side under the forehead, fingers across (left -> body right +Z, right ->
// body left -Z), palms down; the left hand flat on the mat, the right one on top of it. The elbow pole is solved so each elbow lies
// out to the side on the mat (elbow joint ELY above it): two-bone circle about the shoulder -> wrist line, point at height ELY that is
// farthest out to the side (hub v3 shoulders on this body: (-0.0457, 0.1831, +-0.1879)).
const HX = 0.165, HYL = 0.031, HYR = 0.069, HZ = 0.07;
const FA = 6, ELY = 0.047, HEADX = -11;
const UA = 0.25678, FAL = 0.22805, sz = s => (s === 'left' ? -1 : 1);
const fdir = s => { const r = FA * Math.PI / 180; return [+Math.sin(r).toFixed(4), 0, +(-sz(s) * Math.cos(r)).toFixed(4)]; };
const wristW = (s, y) => [HX, y, sz(s) * HZ];
function elbowPole(s, W) {
  const S = [-0.0457, 0.1831, sz(s) * 0.1879], u0 = W.map((x, i) => x - S[i]), d = Math.hypot(...u0), u = u0.map(x => x / d);
  const ap = (UA * UA - FAL * FAL + d * d) / (2 * d), h = Math.sqrt(UA * UA - ap * ap);
  const c = [u[1] * 0 - u[2] * 1, u[2] * 0 - u[0] * 0, u[0] * 1 - u[1] * 0], cn = Math.hypot(...c), e1 = c.map(x => x / cn);
  const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
  let best = null;
  for (let k = 0; k < 720; k++) { const t = k * Math.PI / 360, n = e1.map((x, i) => x * Math.cos(t) + e2[i] * Math.sin(t));
    const E = S.map((x, i) => x + u[i] * ap + n[i] * h); if (Math.abs(E[1] - ELY) > 0.004) continue;
    if (!best || sz(s) * E[2] > sz(s) * best.E[2]) best = { E, n }; }
  return r4(best.E.map((x, i) => x + best.n[i] * 0.3));
}
const hand = (s, y) => { const W = wristW(s, y); return { mode: 'free', frame: 'world', wrist: W, finger: fdir(s), normal: [0, -1, 0], pole: elbowPole(s, W) }; };
const P = build(DUR, {
  pelvis: [-0.45, PY, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], 6]] },
  hands: { left: hand('left', HYL), right: hand('right', HYR) },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: ANK_LS, rot: [[qAxis(QL), qDeg(QL)]], poleLow: [0.09, 0.5, -0.6] },
    right: { mode: 'free', frame: 'hips', ankle: ankR, rot: [[t => qAxis(footQ(-1, EXT * lift(t))), t => qDeg(footQ(-1, EXT * lift(t)))]], poleLow: [-0.09, 0.5, -0.6] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift });
const flat = () => SHAPES.flat;
export default {
  id: 't-prone-straight-leg-raise', name: '分腿趴姿直腿后踢', nameEn: 'Split Prone Straight-Leg Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // head: 11 deg of neck extension (V5 v5r2 head, + = chin to chest) lifts the forehead onto the back of the top hand
  v5r2: { fps: 30, head: perFrame(DUR, () => [HEADX, 0, 0]), hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['glute-max', 'hamstrings'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.4, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'rightAnkle', 'leftElbow', 'rightElbow'], pad: 0.12, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 640, cx: 512, cy: 560 },
  stillAt: 2.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm', 'leftToe'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.5, 0, 0], size: [1.83, 1.5, 0.006] }],
  keyFrames: [0.15, 2.0, 3.2],
  qa: { pins: [], straight: [{ j: 'knee.right', min: 170 }], allowContact: ['thighL|thighR', 'shinL|shinR', 'handL|handR'] },
  flareWarmup: { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
