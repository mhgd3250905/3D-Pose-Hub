// h-db-windmill 哑铃风车 (Dumbbell Windmill), right arm up · fitness-b3 (2026-12-04, sandbox draft). App mirrors for the left side.
// Stance a bit wider than the shoulders, both feet turned ~45 deg to the left. Press the dumbbell overhead in the right hand and lock
// the elbow (arm vertical the whole time). Push the hips back and out to the right first, then let the trunk fold sideways over the
// left leg while the free left hand slides down the inside of the left leg toward the left foot; the right leg stays straight, the
// left knee softens a little. The chest opens toward the ceiling at the bottom so the eyes can stay on the dumbbell. Hold, then
// drive the hips back under and stand up (hips lead, trunk follows). The up-arm stays vertical in the world throughout.
// Facing +Z, head +Y, body left = +X. Pelvis faces 30 deg left (toes 45 deg); the chest is built as one net rotation
// R = X(-tw) . Z(-A) . Y(cy) (cy: chest yaw, A: total side fold, tw: chest opening) split into hips rot + chest waist (world axes);
// both hands in the chest frame from world vertical through R^-1. Solver: pelvis height py with the leg reach angles.
// Loop 8 s, tempo 3-1-2: 0.5 s stand, 3 s down, 1 s hold, 2 s up, 1.5 s stand.
import { build, keys, sg, r4, REST } from '../lib/home-anim.mjs';
const DUR = 8, AR = 0.4875, PY = 30;
const hs = keys([[0, 0], [0.5, 0], [2.6, 1], [4.5, 1], [6.2, 0]], DUR);       // hips push back / right (leads both ways)
const tr = keys([[0, 0], [0.9, 0], [3.5, 1], [4.5, 1], [6.5, 0]], DUR);       // trunk fold (lags both ways)
const A1 = 62, A2 = 34, TW = 32;                                                // pelvis tilt, spine side bend, chest opening at the bottom
const a1 = t => A1 * tr(t), A = t => (A1 + A2) * tr(t), cy = t => 12 * (1 - tr(t)), tw = t => TW * tr(t);
const D = Math.PI / 180;
const rot = (v, ax, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D), [x, y, z] = v;
  return ax === 'x' ? [x, y * c - z * s, y * s + z * c] : ax === 'y' ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; };
const toChest = (t, v) => rot(rot(rot(v, 'x', tw(t)), 'z', A(t)), 'y', -cy(t));   // R^-1 v
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const armC = (s, t, w) => { const S = REST.shoulder(s), d = nrm(toChest(t, w)); return { d, wrist: r4(S.map((x, i) => x + d[i] * AR)) }; };
const right = { mode: 'free', frame: 'chest', relax: 0, wrist: t => armC('right', t, [0, 1, 0]).wrist, finger: t => r4(armC('right', t, [0, 1, 0]).d),
  normal: t => r4(toChest(t, [0, 0, 1])), poleUp: t => r4(toChest(t, [-0.6, 0.4, -0.5])) };
const LW = t => [0.04 * tr(t), -1, 0.10 - 0.06 * tr(t)];                          // free arm: hangs down, a little in front of the left leg
const left = { mode: 'free', frame: 'chest', relax: 0, wrist: t => armC('left', t, LW(t)).wrist, finger: t => r4(armC('left', t, LW(t)).d),
  normal: t => r4(toChest(t, [0.25, 0, -1])), poleUp: t => r4(toChest(t, [0.6, 0.2, -0.6])) };
const P = build(DUR, {
  pelvis: t => r4([-0.15 * hs(t), 0.95, -0.06 * hs(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], PY], [[0, 0, 1], t => -a1(t)]] },
  chest: { waist: [[[0, 0, 1], a1], [[0, 1, 0], t => -PY + cy(t)], [[0, 0, 1], t => -A(t)], [[1, 0, 0], t => -tw(t)]] },
  hands: { left, right },
  feet: {
    left: { mode: 'floor', at: [0.25, 0.02], heading: 45, pitch: 0, pole: [0.9, 0.5, 0.9] },
    right: { mode: 'floor', at: [-0.22, -0.02], heading: 45, pitch: 0, pole: [0.2, 0.5, 1.2] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: t => 178 - 14 * tr(t), weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 178, weight: 10 }],
  solve: { vars: ['px', 'py'], reg: { px: 0.3, py: 0.01 }, iters: 50 },
}, { fold: tr });
export default {
  id: 'h-db-windmill', name: '哑铃风车', nameEn: 'Dumbbell Windmill',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['right'], groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'glute-med', 'deltoids'], side: 'both', pulseTrack: 'fold', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 4.0,
  props: [{ type: 'dumbbell', attach: 'leftHand' }, { type: 'dumbbell', attach: 'rightHand' }],
  keyFrames: [0.3, 2.0, 4.0, 5.5],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [{ j: 'elbow.right', min: 175 }, { j: 'knee.right', min: 172 }], allowContact: [] },
};
