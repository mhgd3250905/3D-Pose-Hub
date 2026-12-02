// t-roll-glutes 泡沫轴滚压臀部 (foam roller glutes, figure-4) · foam roller r1 (2026-12-02), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-glutes.md.
// Sitting on the foam roller (across the mat), hands flat on the mat behind the hips, right foot flat on the mat, the left ankle crossed
// over the right thigh just above the knee (figure 4), trunk leaning back and a little toward the left so the weight sits on the left
// buttock. Pushing with the right foot and the hands, the body rocks slowly so the roller travels over the left buttock, from its lower
// part (above the sit bone) up to its upper part (below the hip bone), and back: the body slides 10 cm toward the feet, so the contact
// moves up the buttock. One side shown; the app mirrors for the other. 12 s loop = 2 slow passes: 0-0.4 s low, roll up 0.4-3.0 s,
// pause, back 3.4-5.6 s, pause.
// Rounds 1-3 (2026-12-01) placed the crossed leg through the solver: the left foot ended 94-104 mm inside the right thigh and both
// wrists were clamped at full reach on every frame. Now the whole body is placed in closed form (drill-anim/lib/foam-roller-place-r1.mjs
// seatedFigure4): the left buttock (sphere model) on the roller, the left shin lying on top of the right thigh 9 cm above the knee
// (skin gaps of both counted), the left knee where the left thigh length puts it, the right knee and both elbows fixed by explicit
// poles. World: feet toward +X, up +Y, body left -Z (as t-roll-hamstrings). No solver.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT, roller, STATUS } from '../lib/foam-roller-r1.mjs';
import { seatedFigure4, norm, r4 } from '../lib/foam-roller-place-r1.mjs';
// TH 60 / RHO 5 (round 4, 2026-12-02: TH 55 / RHO 8 put the right shoulder 0.49 m above the wrist, beyond the arm, and the hub moved the
// trunk to keep the palm planted)
const DUR = 12, TH = 60, RHO = 5, U0 = -0.05, U1 = 0.05, WY = 0.037, REACH = 0.479;
// REACH is measured from the shoulder before the depression below (the hub clamps the wrist at the full arm, 0.4848 m, from there):
// 0.479 keeps 3 mm spare over the pass (rounds 10-11 at 0.485-0.493 were clamped)
const u = keys([[0, U0], [0.4, U0], [3.0, U1], [3.4, U1], [5.6, U0], [6.0, U0], [6.4, U0], [9.0, U1], [9.4, U1], [11.6, U0]], DUR);
// sphere-model correction of the buttock height (V5 skin under the roller) against u: -44 mm from the calibration sweep (gap 44-45 mm
// with the sphere 30 mm up), then the seat gap measured in round 7 (0 mm at u -0.05 to -8 mm at u 0.05) taken out, aiming 1 mm above
// the roller
const CT = [[-0.05, -0.043], [-0.0375, -0.0435], [-0.025, -0.0433], [-0.0125, -0.043], [0, -0.0413], [0.0125, -0.0387], [0.025, -0.0367], [0.0375, -0.0358], [0.05, -0.0351]];
const CORR = v => { if (v <= CT[0][0]) return CT[0][1]; for (let i = 0; i < CT.length - 1; i++) if (v <= CT[i + 1][0]) return CT[i][1] + (CT[i + 1][1] - CT[i][1]) * (v - CT[i][0]) / (CT[i + 1][0] - CT[i][0]); return CT[CT.length - 1][1]; };
const FX = seatedFigure4({ th: TH, rho: RHO, u: 0, lift: CORR(0), FR: [0, 0.09, 0.11] }).P[0] + 0.56, FR = [FX, 0.09, 0.11];
const pose = t => seatedFigure4({ th: TH, rho: RHO, u: u(t), lift: CORR(u(t)), FR });
// hands planted on the mat straight out to the side of the shoulders (which are behind the hips), REACH from the shoulder in the middle
// of the pass, so the 10 cm slide of the shoulders along X changes the reach only by ~3 mm (round 6 set them back and out: the reach
// grew past the arm as the body slid toward the feet, and the hub moved the trunk into the roller)
const MID = seatedFigure4({ th: TH, rho: RHO, u: 0, lift: CORR(0), FR });
export const handAt = side => { const S = MID.S[side], drop = S[1] - WY, h = Math.sqrt(Math.max(0, REACH ** 2 - drop ** 2)), d = [0, 0, side === 'left' ? -1 : 1];
  const o = HAND_FIT[side]; return [+(S[0] + d[0] * h + o[0]).toFixed(4), +(S[2] + d[2] * h + o[1]).toFixed(4)]; };
// per-hand offset [x, z] fitted to the shoulder path the hub actually drives in round 12 (wrist within 0.477-0.481 m of the shoulder
// over the whole pass; the hub clamps at 0.4848): round 12 without it clamped both wrists on 54 of 120 sampled frames
const HAND_FIT = { left: [0.0325, 0.0105], right: [0.0375, -0.0155] };   // + 2 mm outward (round 13: elbows 149.6 deg)
const floorHand = side => ({ mode: 'floor', at: handAt(side), finger: [1, 0], poleUp: [side === 'right' ? -0.3 : 0.3, 1.05, -0.35],
  upperArmTwist: side === 'right' ? -60 : 60, elbowTwist: side === 'right' ? 0 : -340 });
const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: t => r4(pose(t).hips.up), front: t => r4(pose(t).hips.front), rot: [] },
  chest: { waist: [[[0, 0, 1], 0]] },
  // shoulders pressed down away from the ears (as t-roll-hamstrings, 1.5 cm here: the 2 cm of round 9 bent the elbows to 144 deg)
  shoulders: { shift: [0, -0.015, 0] },
  hands: { left: floorHand('left'), right: floorHand('right') },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => r4(pose(t).footL.ankle), rot: [[t => r4(pose(t).footL.rot[0]), t => +pose(t).footL.rot[1].toFixed(3)]], pole: t => r4(pose(t).footL.pole) },
    right: { mode: 'floor', at: [FR[0], FR[2]], heading: 90, pitch: 0, lift: MAT, pole: t => r4(pose(t).poleR) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: t => (u(t) - U0) / (U1 - U0) });
export default {
  id: 't-roll-glutes', name: '泡沫轴滚压臀部', nameEn: 'Foam Roller Glutes',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // chin tucked, eyes toward the knees: with the head in line with the trunk leaning back 60 deg, the face would point 60 deg above
  // the horizon (head tipped back)
  v5r2: { fps: 30, head: perFrame(DUR, () => [50, 0, 0]) },
  highlight: { groups: ['glute-max'], side: 'left', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [0.35, 0.35, -1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'leftPalm', 'rightPalm', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.2, 0, 0], size: [1.83, 0.61, MAT] }, roller([0, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [],
    allowContact: ['shinL|thighR', 'footL|thighR', 'footL|shinR'] },
  foamRoller: { ...STATUS },
};
