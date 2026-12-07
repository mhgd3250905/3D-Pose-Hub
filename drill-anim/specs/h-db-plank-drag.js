// h-db-plank-drag 哑铃平板拖拽（单手往返）(Single-Arm Dumbbell Plank Drag) · fitness-r14 batch 3 (2026-12-06, sandbox draft, Hark).
// One-arm out-and-back variant (approved 2026-12-06): high plank, the right hand keeps hold of one dumbbell that rests on the floor
// just outside the right side of the chest; it drags it under the chest across to the left side and back to the right without
// letting go, the hips stay level and square (no twist, no sag). The left palm stays flat on the floor under the left shoulder, arm
// straight; feet a little wider than in a normal plank for the three-point base. All reps on the right, then switch sides.
// Frame of h-plank-jack: head -X, face down, body left +Z. Right hand: closed grip on the dumbbell handle (handle along X, thumb toward
// the head, palm on the outer side of the handle as on a parallette, wrist over the handle: lib/grip.mjs, chest-B), world-pinned to the handle as the dumbbell slides; the dumbbell is attached to the
// right hand (one hand the whole time, no hand change). Loop 6 s, two reps: 0.3 hold / 1.1 drag across / 0.3 pause / 1.1 drag back / 0.2.
import { build, keys } from '../lib/home-anim.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const r4 = a => a.map(x => +x.toFixed(4));
const DUR = 6, BX = -0.04, BH = 0.0395, Z0 = -0.38, Z1 = 0.01, FX = 1.21;
// grip axis pre-tilted so the hub's fixed dumbbell (which sits off the baked grip axis) lies level along X (measured, rounds 2-3)
const AX = [-0.9662, 0.0, 0.2578];
const rep = s => [[s, 0], [s + 0.3, 0], [s + 1.4, 1], [s + 1.7, 1], [s + 2.8, 0]];
const d = keys([...rep(0), ...rep(3)], DUR);
const bar = t => [BX, BH, Z0 + (Z1 - Z0) * d(t)];
const DB = side => { const A = gripAttach(side); return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot }; };
// hook grip: wrist a little to the inner (+Z) side of the handle, fingers wrapping it from the outside (palm vector rolled 30 deg up;
// at 0 deg the hub fist reaches below the dumbbell plates, past ~45 deg the far end is out of reach)
const g = t => gripPose('right', bar(t), AX, [0, 0.5, -0.866]);
const handR = { mode: 'free', frame: 'world', wrist: t => g(t).wrist, finger: t => g(t).finger, normal: t => g(t).normal,
  poleUp: [0.3, 0.15, -1] };   // elbow bends out to the right, away from the chest
const handL = { mode: 'floor', at: [0, 0.20], clear: 0.0063, finger: [-1, 0], poleUp: [0, 0.9, 0.05] };
const F = s => ({ mode: 'floor', at: [FX, s * 0.17], heading: -90 + s * 4, pitch: 42, floor: 0, pole: [-0.3, 0.05, s * 0.1] });
const P = build(DUR, {
  pelvis: t => [0.42, 0.40, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -17]] },
  hands: { left: handL, right: handR },
  feet: { left: F(1), right: F(-1) },
  constraints: [{ type: 'reach', limb: 'leftArm', angle: 175 },
    { type: 'reach', limb: 'rightLeg', angle: 175 }, { type: 'reach', limb: 'leftLeg', angle: 175 }],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { drag: t => Math.sin(Math.PI * d(t)) ** 0.5 });
export default {
  id: 'h-db-plank-drag', name: '哑铃平板拖拽', nameEn: 'Dumbbell Plank Drag',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat) } },
  highlight: { groups: ['obliques', 'abs', 'serratus', 'deltoids'], side: 'both', pulseTrack: 'drag', pulseBase: 0.3 },
  camera: { dir: [-0.55, 0.75, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.15, k: 0.9, drift: 0, at: 1.55, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 800, cx: 512, cy: 520 },
  stillAt: 1.55,
  props: [{ type: 'gripHand', side: 'right' },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'leftHand', ...DB('left') }],   // left source dumbbell only satisfies the two-hand grasp installer; hidden by the recipe (fixedDumbbellsHidden), as h-db-suitcase-deadlift
  v5: { hubGraspHands: ['right'] },
  keyFrames: [0.15, 0.85, 1.55, 2.25],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'elbow.left', min: 172 }], allowContact: [] },
};
