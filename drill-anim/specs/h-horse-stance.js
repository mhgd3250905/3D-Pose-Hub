// h-horse-stance 马步静蹲 (Horse Stance Hold) · fitness-b1 (2026-12-04, sandbox draft).
// Feet about twice shoulder width, toes turned out ~20 deg, heels flat. Enter: sit straight down between the heels (knees push out
// over the toes, torso stays tall with a slight forward lean, the arms rise forward to shoulder height for balance) until the thighs
// are near level; hold with a small breathing bob; then press through the feet and stand back up (arms lower).
// Facing +Z, head +Y, body left = +X (frame of h-squat). Solver: pelvis height py so each knee reaches its angle on the
// depth track (the ankle targets never fix the knee angle, so the standing knee is really straight on the current leg bones).
// Loop 10 s: 0.5 s stand, 1.6 s down, 5.2 s hold (2 slow breaths), 1.5 s up, 1.2 s stand.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
import { breath } from '../lib/home-anim.mjs';
const DUR = 10, FX = 0.34;
const p = keys([[0, 0], [0.5, 0], [2.1, 1], [7.3, 1], [8.8, 0]], DUR);
const hold = t => (t > 2.1 && t < 7.3 ? Math.sin(Math.PI * (t - 2.1) / 5.2) : 0);
const bob = t => hold(t) * breath(2.6, 0)(t - 2.1);              // 0..1, two slow breaths during the hold
const knee = t => 177 - 93 * p(t) + 6 * bob(t);                  // 177 standing -> ~84 (thighs near level), +6 deg rise on each breath
const lean = t => 2 + 10 * p(t);
const armW = t => 10 + 78 * p(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, armW(t) + lean(t), 6, 0.4855, 0.03)),
  finger: t => r4(armDir(s, armW(t) + lean(t), 6)), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.05 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 20, pitch: 0, poleLow: [0.75, 0.45, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -20, pitch: 0, poleLow: [-0.75, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { down: p });
export default {
  id: 'h-horse-stance', name: '马步静蹲', nameEn: 'Horse Stance Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-med', 'adductors'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.45, 0.22, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 4.7, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 4.7,
  props: [],
  keyFrames: [0.3, 1.3, 4.7, 8.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};
