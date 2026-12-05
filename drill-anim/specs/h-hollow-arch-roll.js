// h-hollow-arch-roll 空心-拱背侧滚 (Hollow to Arch Roll) · fitness-b4 (2026-12-04, sandbox draft).
// Start supine in a hollow hold (lower back pressed into the mat, shoulder blades and legs off the mat, arms overhead by the ears,
// toes pointed). Keeping the whole body tight, roll as one piece onto the side and over to prone; while passing the side the
// hollow opens into an arch (chest and thighs off the mat, arms overhead lifted, belly and pelvis down). Hold the arch, roll back
// the same way to the hollow. Next rep goes to the other side. Arms and legs never drag; the head moves with the upper back.
// Built in the t-hollow-rock frame: supine, head -Z, face +Y, body left +X. Roll r about world Z (r<0 = rolling onto the left
// side, body travels +X; r>0 the right side, travels -X). Every flexion axis is the body's lateral axis Xr = Rz(r)·X, so the
// hollow/arch shape is carried rigidly by the roll. Shape s = 0 hollow .. 1 arch, a function of |r| (opens while passing the side).
// Loop 12 s, each segment 1.5 s: hollow, roll L, arch, roll back, hollow, roll R, arch, roll back.
import { armWrist, armDir, build, keys, leg, sg, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 12;
const rollK = keys([[0, 0], [1.5, 0], [3, -180], [4.5, -180], [6, 0], [7.5, 0], [9, 180], [10.5, 180]], DUR);
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const shape = t => ss((Math.abs(rollK(t)) - 55) / 100);
const L = (a, b) => t => a + (b - a) * shape(t);
// hollow = t-hollow-rock mid-rock pose; arch = h-superman lifted pose expressed in this frame (extension = negative)
const hipP = L(-17, 3), bodyP = L(25, -6), waistP = L(35, -18), thigh = L(8, -12), knee = L(4, 2), phi = L(167, 188), psiS = L(3, 12);
// passing the side the arms squeeze in to the ears (both hands closer overhead) so the bottom arm does not dig into the mat
const sideW = t => Math.sin(rollK(t) * DEG) ** 2, psi = t => psiS(t) - ARM_IN * sideW(t);
const ARM_IN = 21;
const POINT = 38;   // ankle plantarflexion (pointed toes) in both shapes
// pelvis-joint height over the mat by |r| (supine back, side hip, prone belly) and sideways travel (rolling arc of the contact)
const HY = [[0, 0.165], [21, 0.170], [35, 0.180], [45, 0.182], [56, 0.178], [68, 0.167], [81, 0.204], [93, 0.235], [106, 0.233], [118, 0.198], [129, 0.158], [140, 0.158], [150, 0.153], [159, 0.146], [172, 0.142], [180, 0.140]];
const interp = (T, a) => { for (let i = 0; i < T.length - 1; i++) if (a <= T[i + 1][0]) { const u = (a - T[i][0]) / (T[i + 1][0] - T[i][0]); return T[i][1] + (T[i + 1][1] - T[i][1]) * u; } return T[T.length - 1][1]; };
const TRAVEL = 0.44;
const Xr = t => { const a = rollK(t) * DEG; return r4([Math.cos(a), Math.sin(a), 0.0001]); };
const Z = [0, 0, 1];
function foot(side) {
  return {
    mode: 'free', frame: 'hips',
    ankle: t => leg(side, thigh(t), knee(t)).ankle,
    rot: [[Xr, t => -thigh(t) + knee(t) + POINT]],
    poleLow: [sg(side) * 0.085, 0.535, 0.55],
  };
}
function hand(side) {
  const s = sg(side);
  return {
    mode: 'free', frame: 'chest',
    wrist: t => r4(armWrist(side, phi(t), psi(t), 0.484)),
    finger: t => r4(armDir(side, phi(t), psi(t))),
    normal: [-s * 0.55, -0.17, 0.84],
    poleUp: [s * 0.54, 1.64, 0.32],
    upperArmTwist: -s * 35, relax: 0.17,
  };
}
const controls = build(DUR, {
  pelvis: t => { const r = rollK(t), a = Math.abs(r); return r4([-Math.sign(r) * TRAVEL * a / 180, interp(HY, a), 0]); },
  hips: { up: [0, 0, -1], front: [0, 1, 0], rot: [[[1, 0, 0], hipP], [Z, rollK]] },
  chest: { body: [[Xr, bodyP]], waist: [[Xr, waistP]] },
  feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') },
}, { tension: t => 0.6 + 0.4 * Math.abs(2 * shape(t) - 1) });
export default {
  id: 'h-hollow-arch-roll', name: '空心-拱背侧滚', nameEn: 'Hollow to Arch Roll',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false, segmentedSpine: true, segmentedSpineAnchor: 'rig' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: {
    dir: [1, 0.75, 0.25], fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.12, k: 1, at: 0.75, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 930, height: 780, cx: 512, cy: 530 },
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.5, 2.1, 0.006] }],
  highlight: { groups: ['abs', 'erectors'], side: 'both', pulseTrack: 'tension', pulseBase: 0.3 },
  keyFrames: [0.75, 2.25, 3.75, 9.75],
  stillAt: 0.75,
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 170 }, { j: 'elbow.right', min: 170 }, { j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'upperArmL|head', 'upperArmR|head'] },
};
