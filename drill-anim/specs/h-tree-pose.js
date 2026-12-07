// h-tree-pose 树式 (Tree Pose, foot on the calf) · fitness-r14 batch 10 (2026-12-06, sandbox draft, Hark).
// Standing on the LEFT leg (knee straight), the RIGHT knee bends and opens out to the side, the sole of the RIGHT foot rests on the
// inner side of the LEFT calf (below the knee, never on the knee), toes pointing down; pelvis level, both arms reaching straight up
// overhead with the palms facing each other (no prayer clasp). Quiet 8 s hold: one still pose (last frame = first frame). The app
// mirrors the spec for the other side. Frame: +Z front, +X = body left, floor y = 0.
// Closed form: pelvis level, placed so the left hip sits straight above the left ankle at LEG = reach(TH, SH, KNEE); the right foot
// is a world target on the inner left calf (sole facing +X), the right knee found by two-bone IK with an outward pole.
import { build } from '../lib/home-anim.mjs';
import { armWrist, armDir } from './_home-armfix-r1.mjs';
import { add, sub, bodyX, reach, sg, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { KNEE: 177, AX: 0.06, ANK_Y: 0.084, FOOT: [-0.140, 0.30, 0.01], TOE: 55, ARM: 172, ABD: 8, ELB: 175 };
const LEG = reach(TH, SH, CAL.KNEE);
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [] };
const AL = [CAL.AX, CAL.ANK_Y, 0];
export const P0 = r4(sub([AL[0], AL[1] + LEG, AL[2]], bodyX([0, 0, 0], hips).hip('left')));
const AR = add(AL, CAL.FOOT);
const ARM = reach(UA, FA, CAL.ELB);
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: armWrist(s, CAL.ARM, CAL.ABD, ARM), finger: armDir(s, CAL.ARM, CAL.ABD),
  normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.6, 0.2, -1] });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [[[0, 1, 0], 4]], pole: r4([AL[0] + 0.03, 0.5, 0.9]) },
    right: { mode: 'free', frame: 'world', ankle: r4(AR), rot: [[[0, 0, 1], 90], [[1, 0, 0], CAL.TOE]], pole: [-1.2, 0.55, 0.35] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-tree-pose', name: '树式', nameEn: 'Tree Pose',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-med', 'hip-abductors'], side: 'left', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.25, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  stillAt: 2, props: [],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }], straight: [], allowContact: ['footR|shinL'] },
};
