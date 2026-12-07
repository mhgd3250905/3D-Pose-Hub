// h-db-suitcase-deadlift 单手哑铃侧提硬拉 (Single-Arm Suitcase Deadlift) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Feet hip-width, toes slightly out. One dumbbell lies on the floor just outside the right foot, handle running front-to-back along
// the foot. Hips push back and knees bend with a flat back (lean up to LEAN1), the right arm hangs straight down at the side and the
// right hand grips the handle (neutral grip, thumb forward; hub fist, library dumbbell grasp from lib/grip.mjs). Stand up tall with
// the dumbbell at the side, trunk upright and level (no side lean), then lower it back down the same path until the plates touch the
// floor. The left arm hangs relaxed at the left side. The hands are placed in the chest frame from a world-vertical arm, so the
// right arm stays plumb whatever the hinge angle (sumo-squat rule, h-db-sumo-squat).
// Facing +Z, head +Y, body left = +X. Loop 8 s, two reps: 0.4 stand / 1.6 down / 0.3 touch / 1.5 up / 0.2 stand. Working side right.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
import { UA, FA, REST, DEG } from '../lib/ss-geo.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k), nrm = a => mul(a, 1 / Math.hypot(...a));
const toChest = (v, L) => { const c = Math.cos(-L * DEG), s = Math.sin(-L * DEG); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const FIST = 0.099, PLATE = 0.09;
const DB = side => { const A = gripAttach(side); return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot }; };
const DUR = 8, LEAN0 = 3, LEAN1 = 66, K0 = 176, K1 = 62.5, PZ1 = -0.24, ARMX = 0.24;
const rep = s => [[s, 0], [s + 0.4, 0], [s + 2.0, 1], [s + 2.3, 1], [s + 3.8, 0]];
const p = keys([...rep(0), ...rep(4)], DUR);
const lean = t => LEAN0 + (LEAN1 - LEAN0) * p(t);
const knee = t => K0 + (K1 - K0) * p(t);
// right hand: straight arm hanging plumb in the world, slightly out from the side; fist centre on the dumbbell handle
const grip = t => { const L = lean(t), S = REST.shoulder('right'), u = toChest(nrm([-ARMX, -1, 0]), L);
  return gripPose('right', add(S, mul(u, 0.9945 * (UA + FA) + FIST)), toChest([0, 0.075, 1], L), toChest([-1, ARMX, 0], L)); };
const handR = { mode: 'free', frame: 'chest', relax: 0, wrist: t => grip(t).wrist, finger: t => grip(t).finger, normal: t => grip(t).normal, poleUp: t => r4(toChest([-0.6, 0.2, -1], lean(t))) };
const handL = { mode: 'free', frame: 'chest',
  wrist: t => { const L = lean(t), S = REST.shoulder('left'); return r4(add(S, mul(toChest(nrm([0.07 + 0.3 * p(t), -1, 0.02]), L), 0.965 * (UA + FA)))); },
  finger: t => r4(toChest(nrm([0.05 + 0.3 * p(t), -1, 0.04]), lean(t))), normal: t => r4(toChest([-1, 0, 0.1], lean(t))), poleUp: t => r4(toChest([0.6, 0.2, -1], lean(t))) };
const foot = (s, H) => ({ mode: 'floor', at: [sg(s) * 0.10, 0], heading: H, pitch: 0, pole: [sg(s) * 0.12, 0.6, 1] });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 + PZ1 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: handL, right: handR },
  feet: { left: foot('left', 7), right: foot('right', -7) },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { lift: p });
export default {
  id: 'h-db-suitcase-deadlift', name: '单手哑铃侧提硬拉', nameEn: 'Single-Arm Suitcase Deadlift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.relax) } },
  highlight: { groups: ['glute-max', 'quadriceps', 'hamstrings', 'obliques'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.18, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.13, k: 0.95, drift: 0, at: 2.15, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 2.15,
  props: [{ type: 'gripHand', side: 'right' },
    { type: 'dumbbell', length: 0.30, plate: PLATE, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'leftHand', ...DB('left') }],   // left source dumbbell only satisfies the two-hand grasp installer; hidden by the recipe (fixedDumbbellsHidden), as h-chair-seated-db-concentration-curl
  v5: { hubGraspHands: ['right'] },
  keyFrames: [0.2, 1.2, 2.15, 3.1],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'elbow.right', min: 172 }], allowContact: [] },
};
