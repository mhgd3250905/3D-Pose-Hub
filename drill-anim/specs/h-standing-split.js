// h-standing-split 站立劈叉（扶砖）(Standing Split, hands on blocks) · fitness-r14 batch 11 (2026-12-06, sandbox draft, Hark).
// Standing on the LEFT leg (knee straight, foot flat, toes forward +Z), the trunk folded forward and down from the hips, both hands
// on a yoga block each (blocks on their tall side either side of the standing foot, a little in front of it) with straight arms;
// the RIGHT leg lifted straight back and up above hip height (knee straight, toes pointing down/back), the pelvis kept square to
// the floor (not opened). Quiet 8 s hold: one still pose (last frame = first frame). The app mirrors the spec for the other side.
// Frame: +Z front, +X = body left, floor y = 0. Blocks = props `wall` boxes (as h-half-moon-pose), props.js unchanged.
// Closed form: pelvis basis rotated FOLD deg about the body-left axis (+X) (up = trunk direction, front = belly); pelvis placed so
// the left hip sits over the left ankle (toward +Z by LEAN) at LEG = reach(TH, SH, KNEE); the right ankle LEG from the right hip
// along a direction LIFT deg above horizontal toward -Z; wrists straight below the shoulders at reach(UA, FA, ELB); block tops under
// the palms.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, nrm, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8, D = Math.PI / 180;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { FOLD: 132, WAIST: 0, KNEE: 177, LIFT: 56, ELB: 176, ANK_Y: 0.084, AX: 0.09, LEAN: 0.0, ARMX: 0.03, TOE: -115 };
const LEG = reach(TH, SH, CAL.KNEE);
const f = CAL.FOLD * D;
const hips = { up: r4([0, Math.cos(f), Math.sin(f)]), front: r4([0, -Math.sin(f), Math.cos(f)]), rot: [] };
const waist = [[[1, 0, 0], CAL.WAIST]];
const AL = [CAL.AX, CAL.ANK_Y, 0];
const B0 = bodyX([0, 0, 0], hips, waist);
const HL0 = B0.hip('left');
const dyL = Math.sqrt(LEG * LEG - CAL.LEAN * CAL.LEAN);
export const P0 = r4(sub([AL[0], AL[1] + dyL, AL[2] + CAL.LEAN], HL0));
const B = bodyX(P0, hips, waist);
const HR = B.hip('right'), L = CAL.LIFT * D;
export const AR = r4(add(HR, mul([0, Math.sin(L), -Math.cos(L)], LEG)));
const SL = B.shoulder('left'), SR = B.shoulder('right');
const ARM = reach(UA, FA, CAL.ELB);
export const WR_L = r4([SL[0] + CAL.ARMX, SL[1] - Math.sqrt(ARM * ARM - CAL.ARMX ** 2), SL[2]]), WR_R = r4([SR[0] - CAL.ARMX, SR[1] - Math.sqrt(ARM * ARM - CAL.ARMX ** 2), SR[2]]);
// V5 palm sits ~25 mm below the wrist and ~67 mm toward the fingers when flat (h-half-moon-pose); fingers point forward (+Z)
export const BLOCK = { w: 0.10, d: 0.15, h: +(WR_L[1] - 0.030).toFixed(3) };
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [0, 0, 1], normal: [0, -1, 0], pole: r4(add(SL, [0.3, -0.2, -0.3])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [0, 0, 1], normal: [0, -1, 0], pole: r4(add(SR, [-0.3, -0.2, -0.3])) },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [], pole: r4([AL[0], 0.5, AL[2] + 0.9]) },
    right: { mode: 'free', frame: 'world', ankle: AR, rot: [[[1, 0, 0], CAL.TOE]], pole: r4(add(mul(add(HR, AR), 0.5), [0, -0.8, 0])) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-standing-split', name: '站立劈叉（扶砖）', nameEn: 'Standing Split (Hands on Blocks)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glute-max'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [1, 0.15, 0.12], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 520 },
  stillAt: 2,
  props: [
    { type: 'wall', at: [WR_L[0], 0, WR_L[2] + 0.142], size: [BLOCK.w, BLOCK.h, BLOCK.d], base: '#f2b8c6', rimK: 0.3 },
    { type: 'wall', at: [WR_R[0], 0, WR_R[2] + 0.142], size: [BLOCK.w, BLOCK.h, BLOCK.d], base: '#f2b8c6', rimK: 0.3 },
  ],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [], allowContact: [] },
};
