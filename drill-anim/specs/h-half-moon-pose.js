// h-half-moon-pose 半月式 (Half Moon Pose, lower hand on a yoga block) · fitness-r14 batch 7 (2026-12-06, sandbox draft, Hark).
// Standing on the LEFT leg (knee straight, foot pointing to body-left +X, i.e. toward the hand), trunk tipped over to about
// level toward +X, the LEFT hand on a yoga block (on its tall side) in front of the standing foot with a straight arm, the RIGHT
// leg lifted straight behind in line with the trunk at about hip height (toes pointing forward +Z, sole facing away), hips and
// chest turned open to the front (+Z, the camera), the RIGHT arm straight up to the ceiling. Quiet 8 s hold: one still pose (last
// frame = first frame). The app mirrors the spec for the right-leg side. Frame: +Z front, +X = body left, floor y = 0.
// Closed form: pelvis basis from (up = trunk direction, front = pelvis front opened OPEN deg from facing the floor); the pelvis is
// placed so the left hip sits straight above the left ankle at LEG = reach(TH, SH, KNEE); the right ankle is LEG from the right
// hip along -trunk (lifted LIFT deg); wrists at shoulder +- reach(UA, FA, ELB) along world Y; the block top is set under the lower palm.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, nrm, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { RISE: -6.5, OPEN: 68, WAIST: 22, KNEE: 177, LIFT: 4, ELB: 176, ANK_Y: 0.084, ANK: [0, 0, 0] };
const LEG = reach(TH, SH, CAL.KNEE);
const e = CAL.RISE * Math.PI / 180, a = CAL.OPEN * Math.PI / 180;
const U = [Math.cos(e), Math.sin(e), 0];                       // trunk direction (pelvis up)
const hips = { up: r4(U), front: r4([0, -Math.cos(a), Math.sin(a)]), rot: [] };
const waist = [[r4(U), -CAL.WAIST]];
const AL = [CAL.ANK[0], CAL.ANK_Y, CAL.ANK[2]];
const B0 = bodyX([0, 0, 0], hips, waist);
export const P0 = r4(sub([AL[0], AL[1] + LEG, AL[2]], B0.hip('left')));
const B = bodyX(P0, hips, waist);
const HR = B.hip('right'), L = CAL.LIFT * Math.PI / 180;
const AR = add(HR, mul(nrm([-Math.cos(L), Math.sin(L), 0]), LEG));
const SL = B.shoulder('left'), SR = B.shoulder('right');
const ARM = reach(UA, FA, CAL.ELB);
export const WR_L = r4([SL[0], SL[1] - ARM, SL[2]]), WR_R = r4([SR[0], SR[1] + ARM, SR[2]]);
// V5 palm sits 25 mm below the wrist and 67 mm toward the fingers when the hand is flat; palm skin 5 mm under the palm joint
export const BLOCK = { w: 0.15, d: 0.10, h: +(WR_L[1] - 0.030).toFixed(3), x: +(WR_L[0] + 0.08).toFixed(3) };
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [1, 0, 0.15], normal: [0, -1, 0], pole: r4(add(SL, [-0.4, -0.2, -0.1])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [0, 1, 0], normal: [0, 0, 1], pole: r4(add(SR, [-0.4, 0.2, -0.2])) },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [[[0, 1, 0], 90]], pole: r4([AL[0] + 0.9, 0.5, AL[2]]) },
    right: { mode: 'free', frame: 'world', ankle: r4(AR), rot: [[[0, 0, 1], -90]], pole: r4(add(mul(add(HR, AR), 0.5), [0, 0, 0.8])) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-half-moon-pose', name: '半月式', nameEn: 'Half Moon Pose',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-abductors', 'obliques'], side: 'left', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.12, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 520 },
  stillAt: 2,
  props: [{ type: 'wall', at: [BLOCK.x, 0, WR_L[2] + BLOCK.d / 2], size: [BLOCK.w, BLOCK.h, BLOCK.d], base: '#f2b8c6', rimK: 0.3 }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }], straight: [], allowContact: [] },
};
