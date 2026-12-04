// t-roll-calves 泡沫轴滚压小腿 (foam roller calves) · fitness-b9 (Hark, 2026-12-04, branch qua/fitness-b9-hark).
// Sitting on the mat with the foam roller across it under both calves, legs long and together, hands flat on the mat behind the hips
// (fingers toward the feet, arms straight), hips lifted off the mat so the weight rests on the hands and the roller. Pushing with the
// hands, the body slides slowly so the roller travels from just below the backs of the knees (not into the knee crease) down to just
// above the ankles, and back. 12 s loop = 2 slow passes: top 0-0.4 s, roll to above the ankles 0.4-3.0 s, pause, back 3.4-5.6 s,
// pause; t = 0 = 12 s on the same pose (loop closes).
// Same set-up as t-roll-hamstrings (foam roller r1, main): hands, solver (px, py, h0), head tuck; only the leg placement changes. The
// legs lie straight across the roller, sloping SLOPE deg down toward the heels; the back of the calf (CALF depth table below, from the
// leg axis to the back skin, d metres below the hip joint) rests on the roller top.
// Round 2: roller moved 35 cm toward the feet (hands stay at x 0, 0.26-0.48 m behind the hips as in t-roll-hamstrings; round 1 had the
// hands 0.11-0.33 m behind the hips: wrists limited, trunk flat, head 26 mm into the floor) and the calf depth table refit from the
// round 1 shin-roller readings (-12 to +4 mm).
// Round 3: arm reach target 176 -> 172 deg (round 2: the hub limited both wrists on every frame) and the forearm roll (hub elbowTwist)
// set to cancel the V5 elbow twist round 2 measured (L -38, R +58 deg; V5 elbow pinch 0.759): t-roll-hamstrings R 0 / L -340 ->
// R -58 / L -302.
// Head -X, chest up (+Y), body left -Z.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT, R, LEG, roller, STATUS } from '../lib/foam-roller-r1.mjs';
const DUR = 12, RX = 0.97, D_TOP = 0.50, D_LOW = 0.72;
export const CAL = { SLOPE: 4, REACH: 172, ETW_R: -58, ETW_L: -302, CALF: [[0.46, 0.065], [0.52, 0.0707], [0.58, 0.0757], [0.64, 0.0636], [0.70, 0.0475], [0.76, 0.042]] };
const lin = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 0; i < T.length - 1; i++) if (x <= T[i + 1][0]) {
  const f = (x - T[i][0]) / (T[i + 1][0] - T[i][0]); return T[i][1] + (T[i + 1][1] - T[i][1]) * f; } return T[T.length - 1][1]; };
const d = keys([[0, D_TOP], [0.4, D_TOP], [3.0, D_LOW], [3.4, D_LOW], [5.6, D_TOP], [6.0, D_TOP], [6.4, D_TOP], [9.0, D_LOW], [9.4, D_LOW], [11.6, D_TOP]], DUR);
// legs straight across the roller (as foam-roller-r1 legsOnRoller, with the calf depth instead of the thigh depth)
export function legsOnCalves(rx, dd, slope = CAL.SLOPE, pf = 30) {
  const a = slope * Math.PI / 180, u = [Math.cos(a), -Math.sin(a)], n = [-Math.sin(a), -Math.cos(a)], k = R + lin(CAL.CALF, dd);
  const H = [rx - u[0] * dd - n[0] * k, MAT + R - u[1] * dd - n[1] * k];
  const foot = side => { const z = side === 'left' ? -0.0828 : 0.0828, A = [H[0] + u[0] * LEG, H[1] + u[1] * LEG, z];
    const K = [H[0] + u[0] * 0.41 - n[0] * 0.5, H[1] + u[1] * 0.41 - n[1] * 0.5, z];
    return { mode: 'free', frame: 'world', ankle: A, rot: [[[1, 0, 0], pf], [[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], -slope]], pole: K }; };
  return { hip: H, foot };
}
const floorHand = (z, side) => ({ mode: 'floor', at: [0, z], finger: [1, 0], poleUp: [side === 'right' ? -0.3 : 0.3, 1.05, -0.35],
  upperArmTwist: side === 'right' ? -60 : 60, elbowTwist: side === 'right' ? CAL.ETW_R : CAL.ETW_L });
const L = t => legsOnCalves(RX, d(t));
const r4 = a => a.map(x => +x.toFixed(4));
const foot = side => ({ mode: 'free', frame: 'world', ankle: t => r4(L(t).foot(side).ankle), rot: L(0).foot(side).rot, pole: t => r4(L(t).foot(side).pole) });
const P = build(DUR, {
  pelvis: [0.37, 0.24, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -20]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  shoulders: { shift: [0, -0.02, 0] },
  hands: { right: floorHand(0.2, 'right'), left: floorHand(-0.2, 'left') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'reach', limb: 'rightArm', angle: CAL.REACH, weight: 4 }, { type: 'reach', limb: 'leftArm', angle: CAL.REACH, weight: 4 },
    ...['leftHip', 'rightHip'].flatMap(j => [{ type: 'joint', joint: j, axis: [1, 0, 0], value: t => +L(t).hip[0].toFixed(4), weight: 6 },
      { type: 'joint', joint: j, axis: [0, 1, 0], value: t => +L(t).hip[1].toFixed(4), weight: 6 }]),
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { roll: t => (d(t) - D_TOP) / (D_LOW - D_TOP) });
export const probe = { d, legsOnCalves };
export default {
  id: 't-roll-calves', name: '泡沫轴滚压小腿', nameEn: 'Foam Roller Calves',
  sourceBatch: 'fitness-b9',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, () => [40, 0, 0]) },
  highlight: { groups: ['calves'], side: 'both', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [-0.3, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee'], pad: 0.12, k: 0.72, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 530 },
  stillAt: 3.0,
  shadow: { joints: ['rightPalm', 'leftPalm', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.45, 0, 0], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [{ j: 'knee.right', min: 170 }, { j: 'knee.left', min: 170 }, { j: 'elbow.right', min: 168 }, { j: 'elbow.left', min: 168 }],
    allowContact: ['thighL|thighR', 'shinL|shinR'] },
  foamRoller: { ...STATUS },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
