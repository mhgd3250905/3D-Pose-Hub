// h-side-plank-crunch 前臂侧桥肘膝收 (forearm side plank crunch) · fitness-r14 batch 8 (qua, 2026-12-06, branch qua/fitness-r14).
// Straight-leg forearm side plank on the LEFT forearm (elbow under the shoulder, forearm flat pointing forward, legs straight and stacked,
// hips up so head, trunk and legs make one line), top (right) arm reaching straight past the head. Crunch: the top knee bends and drives
// forward while the top elbow bends and comes down, so elbow and knee move toward each other (they get close, they do not touch); then
// both reach back out to the start. The bottom forearm and the bottom foot never move. One side shown (right on top); the app mirrors.
// Body and solver taken unchanged from t-forearm-side-plank (frame: body up -> +X tilted by the hip roll about +Z, front -> +Z, body left
// -> down; px / py / h0 put the left elbow on its mat point and the bottom ankle at its height). Only the top limbs move, on track 'c':
// right wrist (chest rest frame) from overhead (shoulder + 0.48 m straight up the body) to beside the right ear, elbow aimed forward-down
// toward the knee; right ankle (hips rest frame) from the stacked straight leg to a knee drive (hip ~110 deg, knee ~73 deg), knee aimed forward.
// Built with build(): the top wrist / elbow aim / ankle / knee aim are lerped by c(t) (cosine ease); the top arm's hub elbowTwist =
// minus the V5 elbow twist read along c with no compensation (it swings from +48 to -146 deg as the elbow aim passes forward-down).
// Bottom and top ankles 2.3 mm above the rest straight-leg point (AY): knees ~173 deg, no reach clamp; overhead wrist 0.4837 m from the
// shoulder: elbow ~174.6 deg straight.
// round 2: round 1 kept the elbow and knee 0.62 m apart (joint centres) at the crunch, not visibly close: the knee now drives to
// hip ~110 deg (ankle below the knee), the elbow aims down toward the hip and the hand ends in front of the head; elbow-knee joint
// centres 0.31 m at the crunch. TW re-read for the new path (TW0 = round 1).
// 2 reps x 3.0 s = 6 s: start 0.3, crunch 1.0, hold 0.3, reach back 1.1, start 0.3.
import { build } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const DUR = 6;
const TH0 = 18.2;
const EY = 0.048, WY = 0.031, EZ = -0.014, FAL = 0.228;
const ANK_Y = 0.086;
const AX = 0.045, AY = 0.0915;                                // ankles 1 cm above the rest straight-leg point: knees ~176, no reach clamp
const SHR = [-0.1879, 1.3702, -0.0042];
const OVER = [SHR[0] - 0.02, +(SHR[1] + 0.4837).toFixed(4), 0.0];       // straight past the head along the body
const EAR = [-0.2, 1.5, 0.15];                                         // hand beside the right ear
const ANK_T = [-0.10, 0.65, 0.42];                                     // knee drive ankle (rest hips frame)
const ez = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
const cAt = t => { const u = t % 3; return u < 0.3 ? 0 : u < 1.3 ? ez(u - 0.3) : u < 1.6 ? 1 : u < 2.7 ? 1 - ez((u - 1.6) / 1.1) : 0; };
const L = (a, b, k) => a.map((x, i) => +(x + (b[i] - x) * k).toFixed(5));
// hub elbowTwist = minus the V5 elbow twist read along the crunch (table over c)
const TW0 = [[0, 9], [0.024, 14], [0.095, 36.3], [0.206, 47.7], [0.345, 38.6], [0.429, 6.9], [0.5, -34.2], [0.655, -93.4], [0.794, -118.9], [0.905, -133.9], [1, -145.6]];
const TW = [[0, 13.8], [0.024, 28.7], [0.095, 45.9], [0.206, 59.6], [0.345, 59.5], [0.5, -22.5], [0.655, -108.9], [0.794, -130.5], [0.905, -139], [1, -142.6]];
const twAt = c => { for (let i = 1; i < TW.length; i++) if (c <= TW[i][0]) { const [a, x] = TW[i - 1], [b, y] = TW[i]; return x + (y - x) * (c - a) / ((b - a) || 1); } return TW[TW.length - 1][1]; };
const ANK0 = [-AX, AY, 0.0057], POLE_A = [-0.35, 1.6, -0.35], POLE_B = [-0.30, 0.95, 0.35], KP_A = [-0.07, 0.5, 0.4], KP_B = [-0.10, 1.2, 0.9];
const P = build(DUR, {
  pelvis: [-0.506, 0.341, 0],
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], TH0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0, WY, EZ + FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0, -0.6, -0.4] },
    right: { mode: 'free', frame: 'chest', wrist: t => L(OVER, EAR, cAt(t)), finger: [0, 1, 0], normal: [0, 0, 1], poleUp: t => L(POLE_A, POLE_B, cAt(t)), elbowTwist: t => +(-twAt(cAt(t))).toFixed(3) },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [AX, AY, 0.0057], poleLow: [0.07, 0.5, 0.4], rot: [] },
    right: { mode: 'free', frame: 'hips', ankle: t => L(ANK0, ANK_T, cAt(t)), poleLow: t => L(KP_A, KP_B, cAt(t)), rot: [] },
  },
  constraints: [
    { type: 'mid', limb: 'leftArm', at: [0, EY, EZ], weight: 1 },
    { type: 'point', frame: 'hips', at: [AX, AY, 0.0057], axis: [0, 1, 0], value: ANK_Y, weight: 1 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.01, py: 0.01, h0: 0.001 }, iters: 60 },
}, { c: cAt });
export default {
  id: 'h-side-plank-crunch', name: '前臂侧桥肘膝收', nameEn: 'Forearm Side Plank Crunch',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  highlight: { groups: ['obliques', 'abs'], side: 'right', pulseTrack: 'c', pulseBase: 0.35 },
  camera: { dir: [0.18, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'rightKnee', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 1.45, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 1.45,
  props: [{ type: 'mat', at: [-0.45, 0, 0.05], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.15, 0.8, 1.45, 2.2],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'leftAnkle' }], allowContact: [] },
};
