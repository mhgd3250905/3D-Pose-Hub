// h-glute-bridge-march 臀桥交替提膝 (glute bridge march, knee to 90/90) · fitness-b6 (Hark, 2026-12-04, branch qua/fitness-b6-hark).
// Lying on the back, knees bent, feet flat hip-width apart, arms long beside the body with the palms flat on the mat. The hips are held
// up in a bridge the whole loop (shoulders, hips and knees in one line). Keeping the pelvis level and the hips high, the right knee
// lifts toward the chest until the thigh is vertical and the shin is parallel to the floor (knee ~90 deg), then sets the foot back
// down; then the left. 1 s up, 1 s down per side; R, L, R, L in 8 s. The stance foot keeps the whole sole on the mat.
// Closed form, no solver: the trunk is the bridge top of h-bridge-march (pelvis / hips / waist unchanged, constant all loop, so the
// hip height and the pelvis never move); arms of h-bridge-march-r3 (neck-relief-floor-r1 supineHand: straight on the mat ~20 deg out,
// palms down, humerus turned 30 deg in). Each leg is a sagittal two-bone chain from its hip joint (drill-anim/specs/_fb3h-body.mjs):
// the stance ankle is the flat-foot point (FX, ANKH, +-FZ, sandbox V5 sole 1.5 mm off the mat); the marching leg turns its thigh from the stance angle to THIGH_UP deg
// (from +X, 90 = vertical) and its shin from the stance angle to horizontal (toward the feet), eased, so the knee ends at
// ~88 deg (thigh 2 deg past vertical, shin level); the foot turns from flat (pitch 0) to PITCH_UP (toes up, ankle near neutral).
// Frame: head -X, face up +Y, body left = -Z (h-bridge-march).
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { TH, SH, add, sub, mul, nrm, len, ez, bodyX, midJoint } from './_fb3h-body.mjs';

const DUR = 8, D2R = Math.PI / 180, PALMX = 0.033;
export const CAL = { FX: 0.40, FZ: 0.11, ANKH: 0.0855, THIGH_UP: 92, PITCH_UP: -72 };
// h-bridge-march bridge-top trunk (v2 numbers kept as published: pelvis height 0.283, shoulder pivot 0.142, waist 9 deg)
const LW = 0.1412, LC = 0.3294, SX = -0.47;
const geo = (() => { const py = 0.283, sy = 0.142, b = 9;
  const a = Math.asin(Math.max(-1, Math.min(1, (py - sy - LC * Math.sin(b * D2R)) / LW))) / D2R;
  return { a, b, px: SX + LW * Math.cos(a * D2R) + LC * Math.cos(b * D2R), py }; })();
const PEL = [geo.px, geo.py, 0];
const HIPS = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], +geo.a.toFixed(3)]] };
const X = bodyX(PEL, HIPS, []);
const sgz = s => (s === 'left' ? -1 : 1);
// lift phase per side: R up 0-1, down 1-2; L up 2-3, down 3-4; repeat
const mOf = (s, t) => { const x = ((t % 4) + 4) % 4, o = s === 'right' ? 0 : 2, y = x - o; return y < 0 || y > 2 ? 0 : y < 1 ? ez(y) : 1 - ez(y - 1); };
const hipW = s => X.hip(s);
const A0 = s => [CAL.FX, CAL.ANKH, sgz(s) * CAL.FZ];
const K0 = s => { const H = hipW(s), A = A0(s); return midJoint(H, A, TH, SH, add(mul(add(H, A), 0.5), [0, 1, 0])); };
const ang = v => Math.atan2(v[1], v[0]) / D2R;
const legOf = (s, m) => {
  const H = hipW(s), k0 = K0(s), a0 = A0(s);
  if (m <= 0) return { A: a0, K: k0 };
  const th0 = ang(sub(k0, H)), sh0 = ang(sub(a0, k0));
  let sh0u = sh0; while (sh0u > 180) sh0u -= 360; while (sh0u < -180) sh0u += 360;
  const th = (th0 + (CAL.THIGH_UP - th0) * m) * D2R, sh = (sh0u + (0 - sh0u) * m) * D2R;
  const K = add(H, [TH * Math.cos(th), TH * Math.sin(th), 0]);
  // keep the stance ankle's z (hip-width) all the way: the hip and ankle z differ a little, carry that offset linearly
  const kz = k0[2], az = a0[2];
  const Kz = [K[0], K[1], kz], A = [Kz[0] + SH * Math.cos(sh), Kz[1] + SH * Math.sin(sh), az];
  return { A, K: Kz };
};
export const probe = { geo, hipW, legOf, K0, A0, mOf };
const pole = (s, t) => { const m = mOf(s, t), { A, K } = legOf(s, m), H = hipW(s), mid = mul(add(H, A), 0.5); return r4(add(K, mul(nrm(sub(K, mid)), 0.5))); };
const supineHand = side => { const g = side === 'left' ? -1 : 1;
  return { mode: 'floor', at: [PALMX, g * 0.348], finger: [1, g * 0.364], poleUp: [0, -1, g * 0.3], upperArmTwist: side === 'left' ? 30 : -30, elbowTwist: 0 }; };
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(legOf(s, mOf(s, t)).A),
  rot: [[[1, 0, 0], t => +(CAL.PITCH_UP * mOf(s, t)).toFixed(4)], [[0, 1, 0], 90]], pole: t => pole(s, t) });
const P = build(DUR, {
  pelvis: r4(PEL),
  hips: HIPS,
  chest: { waist: [[[0, 0, 1], +(geo.b - geo.a).toFixed(3)]] },
  hands: { right: supineHand('right'), left: supineHand('left') },
  feet: { right: foot('right'), left: foot('left') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { mR: t => mOf('right', t), mL: t => mOf('left', t), effort: t => Math.max(mOf('right', t), mOf('left', t)) });
export default {
  id: 'h-glute-bridge-march', name: '臀桥交替提膝', nameEn: 'Glute Bridge March (Knee to 90/90)',
  sourceBatch: 'fitness-b6',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'abs'], side: 'both', pulseTrack: 'effort', pulseBase: 0.6 },
  camera: { dir: [0.3, 0.42, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow'], pad: 0.12, k: 0.9, drift: 0, at: 1.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 1.0,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.22, 0, 0] }],
  keyFrames: [0.0, 1.0, 3.0, 4.0],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'params.mL<0.001' }, { c: 'footR', when: 'params.mR<0.001' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'upperArmR|torso', 'upperArmL|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
