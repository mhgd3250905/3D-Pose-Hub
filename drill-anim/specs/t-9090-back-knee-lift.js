// t-9090-back-knee-lift 90/90 后腿膝盖抬起（脚踩地） (90/90 back-knee lift, foot planted) · Flare 练前热身（开哥实战版）r1 (2026-11-25,
// branch codex/flare-warmup-r1). Standard: tools/flare-warmup-r1/standards/t-9090-back-knee-lift.md.
// 开哥定稿：90/90 坐姿，后侧腿脚掌踩地不动，只把后腿膝盖向上抬离地面再放下，慢速。每侧 8 次。
// （区别于现有 h-9090-liftoff「90/90 后腿主动抬起」——那个抬后脚、膝盖贴地；这个脚不动、抬膝盖。）
// 90/90 set-up of h-9090-liftoff-r2 / s-9090 (head +Y, body left = +X; RIGHT leg in front, shin across the body; LEFT leg out to
// the side, knee 90 deg, shin pointing back, foot on its inner edge via drill-anim/specs/_9090-feet.mjs). The LEFT (back) ankle and
// foot stay exactly where they are; the left knee orbits the left hip -> ankle line (hip internal rotation eases off), so it rises
// off the mat while the foot stays planted, then comes back down. Upper body tall, arms reaching forward at chest
// height (hands off the mat, as s-9090-lfx1).
// Loop 8 s = 2 reps of 4 s: 0.4 s down, 1.4 s lift, 0.6 s hold, 1.4 s lower, 0.2 s (the App shows each side; 8 per side).
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { REST, restPtW, rotAbout } from '../lib/ss-geo.mjs';
import { ROT_R, ROT_L, ANKLE_R, ANKLE_L } from './_9090-feet.mjs';
const DUR = 8, LIFT = 30;                    // knee orbit about the hip -> ankle line at the top (deg)
const DOWN = -9.6;                            // start: knee orbited down onto the mat (the h-9090-liftoff knee point sits ~4 cm up)
const PEL = [0, 0.140, 0];                   // buttocks / backs of the thighs resting on the mat (V5 seat skin ~0 mm)
const F = [0.6, 0, 0.8], L = [0.8, 0, -0.6];  // body front and body left (horizontal)
const hips = { up: [0, 1, 0], front: F, rot: [[[1, 0, 0], 0]] };
const HL = restPtW(hips, PEL, REST.hip('left'));
const AL = ANKLE_L, POLEL = [1.0, 0.1, 0.1];
const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.hypot(...a));
const kneeOf = (H, A, Pp) => { const d = sub(A, H), Ln = Math.hypot(...d), u = mul(d, 1 / Ln), T = 0.353, S = 0.4098;
  const x = (T * T - S * S + Ln * Ln) / (2 * Ln), r = Math.sqrt(Math.max(0, T * T - x * x)); const c = add(H, mul(u, x));
  let w = sub(Pp, c); w = nrm(sub(w, mul(u, dot(w, u)))); return add(c, mul(w, r)); };
const KL = kneeOf(HL, AL, POLEL);
const ax = sub(AL, HL);                                         // hip -> ankle line: the knee orbits it
const SGN = rotAbout(KL, HL, ax, 10)[1] > KL[1] ? 1 : -1;      // positive lift raises the knee
const p = keys([[0, 0], [0.4, 0], [1.8, 1], [2.4, 1], [3.8, 0], [4.4, 0], [5.8, 1], [6.4, 1], [7.8, 0]], DUR);
const knee = t => rotAbout(KL, HL, ax, SGN * (DOWN + LIFT * p(t)));
const poleL = t => { const K = knee(t), m = mul(add(AL, HL), 0.5); return r4(add(K, mul(sub(K, m), 2))); };
// arms forward at chest height, sitting tall, hands off the mat: the arm pose of s-9090-lfx1 (legacy-fix r1, 开哥 2026-11-21 选定 s-9090
// 换髋重做版「上身尽量坐直，双手往前伸」), copied (chest-frame rest coordinates). The V5 arms are too short to reach the mat from an
// upright sit (palms behind the hips cost a 25-30 deg lean back in the sandbox), so the hands stay forward.
const handFwd = s => { const sg = s === 'left' ? 1 : -1;
  return { mode: 'free', frame: 'chest', wrist: [sg * 0.2255, 1.3534, 0.4763], finger: [sg * 0.1392, -0.0346, 0.9897], normal: [0, -1, 0.3], poleUp: [sg * 0.5, 1, -0.3], relax: 0.25 }; };
const P = build(DUR, {
  pelvis: PEL,
  hips,
  chest: { waist: [[L, 0]] },
  hands: { left: handFwd('left'), right: handFwd('right') },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: ANKLE_R, rot: ROT_R, pole: [-0.3, 0.04, 1.0], thighTwist: 60 },   // pole 6 cm lower than h-9090-liftoff: the front shin rests on the mat
    left: { mode: 'free', frame: 'world', ankle: AL, rot: ROT_L, pole: poleL, thighTwist: 40 },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: p });
export default {
  id: 't-9090-back-knee-lift', name: '90/90 后腿膝盖抬起', nameEn: '90/90 Back-Knee Lift (Foot Planted)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-abductors', 'glute-max'], side: 'left', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.75, 0.32, 0.75], fit: ['head', 'leftKnee', 'rightKnee', 'pelvis', 'leftToe', 'rightToe', 'leftAnkle', 'leftPalm', 'rightPalm'], pad: 0.16, k: 1.0, drift: 0, at: 2.1, fitTimeline: true },
  frame: { mode: 'fit', width: 640, height: 640, cx: 512, cy: 540 },
  stillAt: 2.1,
  shadow: { joints: ['leftKnee', 'rightKnee', 'pelvis', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.1, 0, -0.1], size: [1.3, 1.3, 0.006], yaw: 0 }],
  keyFrames: [0.2, 2.1],
  qa: { allowContact: ['footR|shinL', 'footR|thighL', 'shinR|thighL', 'thighR|shinR', 'thighL|shinL'] },
  flareWarmup: { version: 'r1', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
