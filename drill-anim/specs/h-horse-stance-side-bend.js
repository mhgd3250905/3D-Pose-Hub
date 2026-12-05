// h-horse-stance-side-bend 马步单臂过头侧屈 (Horse Stance Overhead Side Bend) · fitness-b13 (2026-12-04, sandbox draft, Hark).
// Base = h-horse-stance (b1, file unchanged, set-up copied): feet about twice shoulder width, toes out 20 deg, knees over the toes,
// torso tall with a slight forward lean, arms forward while sitting down. Keep the squat: the right straight arm rises overhead while
// the left straight arm lowers down and out (30 deg forward, 34 deg out) beside the left thigh (no touch), the chest bends left ~25 deg (head rides with the chest), hold, come back;
// then the left arm up and bend right; stand. Facing +Z, head +Y, body left = +X.
// Loop 12 s: 0.4 stand, 1.6 down, right arm up 2.2-3.0 / bend left 2.6-3.8 / hold 1.0 / back 4.8-5.8 / arm forward 5.6-6.2,
// then the left side from 6.0 (same timing +3.8 s), 1.5 s up, 0.6 s stand.
import { build, keys, armWrist, armDir, sg, r4, lerp, norm } from '../lib/home-anim.mjs';
const DUR = 12, FX = 0.34, BEND = 25;
const p = keys([[0, 0], [0.4, 0], [2.0, 1], [9.9, 1], [11.4, 0]], DUR);
const upR = keys([[0, 0], [2.2, 0], [3.0, 1], [5.6, 1], [6.2, 0]], DUR), upL = t => upR(t - 3.8);
const bL = keys([[0, 0], [2.6, 0], [3.8, 1], [4.8, 1], [5.8, 0]], DUR), bR = t => bL(t - 3.8);
const knee = t => 177 - 93 * p(t);
const lean = t => 2 + 10 * p(t);
const baseW = t => 10 + 78 * p(t) + lean(t);
const UP = s => (s === 'left' ? upL : upR), DN = s => (s === 'left' ? upR : upL);
const phi = s => t => baseW(t) + (172 - baseW(t)) * UP(s)(t) + (30 - baseW(t)) * DN(s)(t);
const psi = s => t => { const b = 6 + 8 * (1 - p(t)); return b + (8 - b) * UP(s)(t) + (34 - b) * DN(s)(t); };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(s)(t), psi(s)(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(s)(t), psi(s)(t))), normal: t => r4(norm(lerp([-sg(s), 0, 0], [-sg(s), 0, 0.0001], UP(s)(t)))),
  poleUp: t => r4(lerp(lerp([sg(s) * 0.35, 1.1, -0.2], [sg(s) * 0.6, 0.2, -1.0], UP(s)(t)), [sg(s) * 0.4, 0.3, -1.0], DN(s)(t))) });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.05 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], -2], [[0, 0, 1], t => +(BEND * (bR(t) - bL(t))).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 20, pitch: 0, poleLow: [0.75, 0.45, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -20, pitch: 0, poleLow: [-0.75, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { bend: t => Math.max(bL(t), bR(t)) });
export default {
  id: 'h-horse-stance-side-bend', name: '马步单臂过头侧屈', nameEn: 'Horse Stance Overhead Side Bend',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'lats', 'quadriceps'], side: 'both', pulseTrack: 'bend', pulseBase: 0.3 },
  camera: { dir: [0.2, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 4.3, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 4.3,
  props: [],
  keyFrames: [0.2, 2.1, 4.3, 8.1],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};
