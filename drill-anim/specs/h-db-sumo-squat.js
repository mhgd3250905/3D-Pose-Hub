// h-db-sumo-squat 双手持铃相扑深蹲 (Dumbbell Sumo Squat) · fitness-b18 (2026-12-04, sandbox draft, Hark).
// Legs, stance and squat path = b12 h-sumo-squat-calf-raise (file unchanged; heel raise removed): feet about twice shoulder width, toes
// out 20 deg, knees track over the toes, sit to thighs near level with the knee angle held by the solver (pelvis height), torso tall
// with a slight forward lean. Arms: straight, hanging just in front of vertical and converging to the midline; both hands side by side,
// palms up, open (relaxed V5 hands, no fist), cupping the underside of the top plate of one dumbbell that hangs vertically between the
// legs (dumbbell rigid in the right hand frame, from the probe: handle vertical through the midpoint of the palms, top plate resting on both palms).
// Facing +Z, head +Y, body left = +X. Loop 8 s, two reps: 0.3 stand / 1.5 down / 0.4 hold / 1.5 up / 0.3 stand.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const DUR = 8, FX = 0.34, DEG = Math.PI / 180;
const rep = s => [[s, 0], [s + 0.3, 0], [s + 1.8, 1], [s + 2.2, 1], [s + 3.7, 0]];
const p = keys([...rep(0), ...rep(4)], DUR);
const knee = t => 177 - 93 * p(t);
const lean = t => 2 + 12 * p(t);
const PHI = 14.5, PSI = -12.45, AR = 0.4842;          // arm forward of world vertical (deg), toward the midline (deg), wrist reach
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(armWrist(s, lean(t) + PHI, PSI, AR, 0)),
  finger: t => { const L = lean(t) * DEG; return r4([-sg(s) * 0.12, Math.sin(L) - 0.05, Math.cos(L)]); },
  normal: t => { const L = lean(t) * DEG; return r4([0, Math.cos(L), -Math.sin(L) - 0.25]); },
  poleUp: [sg(s) * 0.6, 1.0, -0.6] });
const foot = (s, H) => ({ mode: 'floor', at: [sg(s) * FX, 0], heading: H, pitch: 0, poleLow: [sg(s) * 0.75, 0.45, 1] });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.05 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left', 20), right: foot('right', -20) },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { squat: p });
export default {
  id: 'h-db-sumo-squat', name: '双手持铃相扑深蹲', nameEn: 'Dumbbell Sumo Squat',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.relax), right: perFrame(DUR, () => SHAPES.relax) } },
  highlight: { groups: ['quadriceps', 'adductors', 'glute-max'], side: 'both', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [0.45, 0.22, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 2.0,
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.07, attach: 'rightHand', offset: [-0.0862, 0.0685, -0.0601], rot: [[[0.4949, -0.5174, -0.6981], 112.17]] }],
  keyFrames: [0.15, 1.05, 2.0, 2.95],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: ['handL|handR'] },
};
