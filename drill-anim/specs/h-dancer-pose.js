// h-dancer-pose 舞王式 (Dancer's Pose, beginner shape) · fitness-r14 batch 7 (2026-12-06, sandbox draft, Hark).
// Standing on the LEFT leg (knee straight), the RIGHT knee bends and the right thigh reaches back behind the body; the RIGHT hand
// holds the right ankle from the inside (palm on the inner ankle) and the foot presses back and up into the hand; the trunk leans
// a little forward and the LEFT arm reaches straight forward and up. Quiet 8 s hold: one still pose (last frame = first frame).
// The app mirrors the spec for the other side. Frame: +Z front, +X = body left, floor y = 0.
// Closed form: pelvis tipped LEAN deg forward about world X and placed so the left hip sits straight above the left ankle at
// LEG = reach(TH, SH, KNEE); right knee = right hip + TH along the thigh direction (BACK deg behind vertical, OUT deg out to the
// side); right ankle = knee + SH along the shin direction (SHIN deg behind vertical); right wrist next to the inner ankle.
import { build } from '../lib/home-anim.mjs';
import { armWrist, armDir } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { LEAN: 12, KNEE: 177, BACK: 46, OUT: 4, SHIN: 2, ANK_Y: 0.084, AX: 0.09, GRIP: [0.062, 0.02, 0.06], FWD: 150, ELB: 176 };
const LEG = reach(TH, SH, CAL.KNEE);
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.LEAN]] };
const AL = [CAL.AX, CAL.ANK_Y, 0];
export const P0 = r4(sub([AL[0], AL[1] + LEG, AL[2]], bodyX([0, 0, 0], hips).hip('left')));
const B = bodyX(P0, hips);
const HR = B.hip('right');
const th = nrm([-Math.sin(CAL.OUT * D), -Math.cos(CAL.BACK * D), -Math.sin(CAL.BACK * D)]);
export const KR = add(HR, mul(th, TH));
export const AR = add(KR, mul([0, Math.cos(CAL.SHIN * D), -Math.sin(CAL.SHIN * D)], SH));
export const WR = r4(add(AR, CAL.GRIP));
export const SR = B.shoulder('right');
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    left: { mode: 'free', frame: 'chest', relax: 0, wrist: armWrist('left', CAL.FWD, 4, reach(UA, FA, CAL.ELB)), finger: armDir('left', CAL.FWD, 4), normal: [-1, 0, 0], poleUp: [0.5, 1.0, -0.4] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR, finger: [0, -0.35, -1], normal: [-1, 0, 0], pole: r4(add(SR, [-0.25, -0.5, -0.3])) },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [[[0, 1, 0], 4]], pole: r4([AL[0] + 0.03, 0.5, 0.9]) },
    right: { mode: 'free', frame: 'world', ankle: r4(AR), rot: [[[1, 0, 0], -120]], pole: r4(add(KR, [0, -0.6, 0.1])) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-dancer-pose', name: '舞王式', nameEn: "Dancer's Pose",
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'hip-flexors'], side: 'right', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-1, 0.15, 0.25], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 520 },
  stillAt: 2, props: [],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }], straight: [], allowContact: ['handR|footR', 'handR|shinR'] },
};
