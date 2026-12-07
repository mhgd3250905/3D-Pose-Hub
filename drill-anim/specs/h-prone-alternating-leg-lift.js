// h-prone-alternating-leg-lift 俯卧交替直腿后抬 (Prone Alternating Leg Lift) · fitness-b17 (2026-12-04, sandbox draft, Hark).
// Legs and pelvis = t-prone-straight-leg-raise (flare-warmup r4; file unchanged) with the split removed (SPLIT 0): legs long and
// together, toes pointed; a straight leg turned about the hub v3 rest hip by EXT deg of hip extension on an exact arc, the foot turns
// with it; pelvis (hip bones) stays on the mat. Arms: straight along the sides, a little out from the body, palms down on the mat
// (chest frame, as t-prone-y-raise builds its arms). Head: neck long, neck neutral (5 deg chin tuck), the forehead just above the mat, eyes down.
// Frame: head +X, body faces the floor (-Y), body left = -Z. Loop 8 s: right leg 0-4 s, left leg 4-8 s; each 0.3 rest, 1.0 up,
// 1.0 hold, 1.5 slow lower, 0.2 rest.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 8;
const EXT = 12;                     // top hip extension, deg (ankle rise ~ 16-17 cm)
const HEADX = 5;                    // slight chin tuck, neck long (V5 v5r2 head, + = chin toward the chest); forehead hovers just above the mat
const rep = t0 => [[t0, 0], [t0 + 0.3, 0], [t0 + 1.3, 1], [t0 + 2.3, 1], [t0 + 3.8, 0]];
const LIFT = { right: keys([...rep(0), [4, 0], [8, 0]], DUR), left: keys([[0, 0], ...rep(4), [8, 0]], DUR) };
const both = t => LIFT.left(t) + LIFT.right(t);
const HIP = s => [s * 0.0815, 0.9157, 0.0037];           // v3 rig rest hips (s = +1 left, -1 right)
const LEGL = 0.8255, ank0 = s => { const H = HIP(s), A = [s * 0.083, 0.093, 0.108], d = A.map((x, i) => x - H[i]), n = Math.hypot(...d);
  return r4(H.map((x, i) => x + d[i] * LEGL / n)); };
const LEGD = -0.1, PY = 0.137;
const ANK = s => r4(rotAbout(ank0(s), HIP(s), [1, 0, 0], -LEGD));
const liftAx = s => { const l = ANK(s).map((x, i) => x - HIP(s)[i]), x = [-l[1], l[0], 0], n = Math.hypot(...x); return x.map(v => v / n); };
const ankAt = (s, t) => r4(rotAbout(ANK(s), HIP(s), liftAx(s), EXT * LIFT[s > 0 ? 'left' : 'right'](t)));
const qAx = (ax, d) => { const n = Math.hypot(...ax), h = d * Math.PI / 360, s = Math.sin(h) / n; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(h)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const toW = v => [v[1], -v[2], -v[0]];
const footQ = (s, ext) => { let q = qAx([0, 0, 1], -80 + LEGD); if (ext) q = qMul(qAx(toW(liftAx(s)), ext), q); return q; };
const qAxis = q => { const n = Math.hypot(q[0], q[1], q[2]); return n < 1e-9 ? [0, 0, 1] : r4([q[0] / n, q[1] / n, q[2] / n]); };
const qDeg = q => { const n = Math.hypot(q[0], q[1], q[2]); return +(2 * Math.atan2(n, q[3]) * 180 / Math.PI).toFixed(4); };
const foot = (s, name) => ({ mode: 'free', frame: 'hips', ankle: t => ankAt(s, t),
  rot: [[t => qAxis(footQ(s, EXT * LIFT[name](t))), t => qDeg(footQ(s, EXT * LIFT[name](t)))]], poleLow: [s * 0.09, 0.5, -0.6] });
// arms (chest frame, rest coords: +X body left, +Y head, +Z front = floor side): straight, ABD deg out from the body, tipped DOWN deg
// toward the floor so the hands rest on the mat; fingers toward the feet, palms toward the floor, elbow points to the ceiling
const ARM = 0.4835, ABD = 12, DOWN = 8.2, SHP = s => [s * 0.1879, 1.3702, -0.0042];
const armDir = s => { const a = ABD * Math.PI / 180, e = DOWN * Math.PI / 180; const d = [s * Math.sin(a), -Math.cos(a), 0];
  return [d[0] * Math.cos(e), d[1] * Math.cos(e), Math.sin(e)]; };
const hand = s => { const d = armDir(s), S = SHP(s);
  return { mode: 'free', frame: 'chest', wrist: r4(S.map((x, i) => x + d[i] * ARM)), finger: r4(d), normal: [0, 0, 1],
    poleUp: r4([S[0] + d[0] * 0.25, S[1] + d[1] * 0.25, S[2] + d[2] * 0.25 - 0.3]) }; };
const P = build(DUR, {
  pelvis: [-0.45, PY, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], 6]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1, 'left'), right: foot(-1, 'right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: both });
const flat = () => SHAPES.flat;
export default {
  id: 'h-prone-alternating-leg-lift', name: '俯卧交替直腿后抬', nameEn: 'Prone Alternating Leg Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, () => [HEADX, 0, 0]), hands: { left: perFrame(DUR, flat), right: perFrame(DUR, flat) } },
  highlight: { groups: ['glute-max', 'hamstrings'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.15, 0.1, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'rightAnkle', 'leftAnkle'], pad: 0.1, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 600, cx: 512, cy: 560 },
  stillAt: 2.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm', 'leftToe'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.58, 0, 0], size: [1.9, 0.7, 0.006] }],
  keyFrames: [0.15, 2.0, 3.9, 6.0],
  qa: { pins: [], straight: [{ j: 'knee.right', min: 170 }, { j: 'knee.left', min: 170 }], allowContact: ['thighL|thighR', 'shinL|shinR'] },
};
