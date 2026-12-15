// Contact revision r2. Seat the mat on the floor and lower the upper-back target slightly so the head and back meet the roller.
// t-roll-chest-opener 纵向泡沫轴开胸 (lying lengthwise on a foam roller, chest and front-of-shoulder opener) · foam roller r1 (2026-12-01),
// backlog, not in any App. Standard: tools/neck-relief-r1/standards/t-roll-chest-opener.md.
// Lying along the foam roller so it runs under the whole spine, from the tailbone to the back of the head (head supported, not hanging
// off the end), knees bent and feet flat hip-width on the mat for balance. The arms rest out to the sides, elbows bent (a low W), backs of
// the hands toward the floor, and slowly slide up into a goal-post (cactus) shape while the chest opens and the fronts of the shoulders
// sink toward the floor; hold and breathe, then slide back. Arms of h-supine-cactus-chest, dropped further below the body (the roller
// lifts the shoulders ~15 cm). 10 s loop: W 0-0.5 s, open 0.5-2.5 s, hold to 7.0 s, back to 9.0 s, rest.
// Frame of h-bridge-march: head -X, chest up (+Y), body left -Z; the roller lies along X under the midline (yaw 0). The sacrum and the
// upper-back skin points on the midline (drill-anim/lib/foam-roller-r1.mjs) are held on the roller top. Solver: px, py, h0 (pitch).
import { build, keys, sg, r4, REST, DEG } from '../lib/home-anim.mjs';
import { UA, FA } from '../lib/ss-geo.mjs';
import { MAT, TOP, backPoint, roller, STATUS } from '../lib/foam-roller-r1.mjs';
const DUR = 10, RX = -0.08, FZ = 0.12, A0 = 45, A1 = 85, TIP = 0.45;
const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k), nrm = a => mul(a, 1 / Math.hypot(...a));
const p = keys([[0, 0], [0.5, 0], [2.5, 1], [7.0, 1], [9.0, 0]], DUR);
// arm in the chest rest frame: upper arm abducted a(t) and tipped TIP back toward the floor, forearm perpendicular, toward the head
const arm = (side, t) => { const a = (A0 + (A1 - A0) * p(t)) * DEG, s = sg(side), S = REST.shoulder(side);
  const u = nrm([s * Math.sin(a), -Math.cos(a), -TIP]), f = nrm([s * Math.cos(a), Math.sin(a), -TIP * 0.6]);
  const E = add(S, mul(u, UA)); return { S, E, u, f, W: add(E, mul(f, FA)) }; };
const hand = side => ({ mode: 'free', frame: 'chest', elbowTwist: -31 * sg(side), relax: 0,
  wrist: t => r4(arm(side, t).W), finger: t => r4(arm(side, t).f), normal: [0, 0, 1],
  poleUp: t => { const A = arm(side, t), M = mul(add(A.S, A.W), 0.5); return r4(add(A.E, add(mul(add(A.E, mul(M, -1)), 2), [0, 0, 0.02]))); } });
// the feet stand on the mat ahead of the hips, knees bent; the roller lifts the hips ~15 cm, so the feet are closer than lying flat
const foot = s => ({ mode: 'floor', at: [RX + 0.36 + 0.50, -sg(s) * FZ], heading: 90, pitch: 0, lift: MAT });
const SACRUM = [0, 0.95, -0.0975], THORAX = backPoint(1.33);
const P = build(DUR, {
  pelvis: [RX + 0.36, 0.25, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], -5.2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'point', frame: 'hips', at: SACRUM, axis: [0, 1, 0], value: TOP - 0.0006, weight: 8 },
    { type: 'point', frame: 'hips', at: SACRUM, axis: [1, 0, 0], value: RX + 0.36, weight: 4 },
    // Calibrate against the R3 upper back and head together.
    { type: 'point', at: THORAX, axis: [0, 1, 0], value: TOP - 0.0014, weight: 8 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { open: p });
const s = {
  revisionOf:'t-roll-chest-opener',alignBendPlanes:true, name: '纵向泡沫轴开胸', nameEn: 'Foam Roller Chest Opener',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'deltoids'], side: 'both', pulseTrack: 'open', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.7, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 4.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.05, MAT, 0], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0], 0)],
  keyFrames: [0.3, 4.0, 8.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
  foamRoller: { ...STATUS },
};
s.id='t-roll-chest-opener-r3';
export default s;
