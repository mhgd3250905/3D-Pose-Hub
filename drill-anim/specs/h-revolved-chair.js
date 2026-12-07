// h-revolved-chair 扭转椅子式 (Revolved Chair Pose, hand on the outer thigh) · fitness-r14 batch 10 (qua, 2026-12-06, branch qua/fitness-r14).
// Chair pose with the feet and knees together (knees level, not staggered): knees bent KNEE deg, hips sitting back, trunk leaning
// forward LEAN deg; the trunk turns to the RIGHT (chest faces body right, -X), the LEFT (lower) hand rests flat on the outside of the
// RIGHT thigh (the other side), the RIGHT (upper) arm reaches straight up (no prayer-hands / elbow-hook version). The head turns with
// the chest (rigid). Quiet 8 s hold: one still pose (last frame = first frame), as h-revolved-triangle (hark/fitness-r14). The app
// mirrors the spec for the other side.
// Closed form (no solver): pelvis basis = lean LEAN deg about world X, no pelvis turn (knees stay level); chest turns TW deg about the
// trunk axis U at the waist. Pelvis z fixed at PZ, (x, y) solved (_fr14q pelvisTwoLegs) so both hip-ankle distances equal
// reach(TH, SH, KNEE); knee poles straight ahead at x = 0 so the knees come together. Left wrist: the palm skin point (wrist + 0.067 m
// along the fingers + 0.030 m along the palm normal, as h-revolved-triangle's flat palm) is put on the outer right thigh, Q of the
// way from hip to knee and ROUT out from the thigh axis (-X side), fingers along the thigh toward the knee, palm facing the thigh.
// Right wrist straight above the right shoulder (elbow ELB).
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { reach } from './_fb4a-body.mjs';
import { pelvisTwoLegs, bodyX, add, sub, mul, nrm, dot, midJoint, sg, TH, SH, UA, FA } from './_fr14q.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { FX: 0.085, ANK_Y: 0.084, KNEE: 100, LEAN: 65, TW: -85, PZ: -0.25, Q: 0.8, ROUT: 0.060, PALM_F: 0.067, PALM_N: 0.030, ELB: 174,
  KPOLE_X: 0 };
const U = [0, Math.cos(CAL.LEAN * D), Math.sin(CAL.LEAN * D)];
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.LEAN]] };
const waist = [[r4(U), CAL.TW]];
const AL = [CAL.FX, CAL.ANK_Y, 0], AR = [-CAL.FX, CAL.ANK_Y, 0];
export const P0 = r4(pelvisTwoLegs(hips, AR, AL, CAL.KNEE, CAL.KNEE, CAL.PZ, 0, 0.6));
const B = bodyX(P0, hips, waist);
const kpole = s => [sg(s) * CAL.KPOLE_X, 0.5, 1];
const HR = B.hip('right'), KR = midJoint(HR, AR, TH, SH, kpole('right'));
const AX = nrm(sub(KR, HR));
const OUT = nrm(sub([-1, 0, 0], mul(AX, dot([-1, 0, 0], AX))));            // outward (body right) normal of the right thigh
export const PALM_PT = r4(add(add(HR, mul(sub(KR, HR), CAL.Q)), mul(OUT, CAL.ROUT)));
const NL = mul(OUT, -1);                                                     // left palm faces the thigh
export const WR_L = r4(sub(sub(PALM_PT, mul(AX, CAL.PALM_F)), mul(NL, CAL.PALM_N)));
const SL = B.shoulder('left'), SR = B.shoulder('right');
const ARM = reach(UA, FA, CAL.ELB);
export const WR_R = r4([SR[0], SR[1] + ARM, SR[2]]);
const foot = (A, s) => ({ mode: 'free', frame: 'world', ankle: r4(A), rot: [[[0, 1, 0], 0]], pole: r4(kpole(s)) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: r4(AX), normal: r4(NL), pole: r4(add(SL, [-0.25, -0.2, 0.1])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [0, 1, 0], normal: [-1, 0, 0], pole: r4(add(SR, [-0.1, 0.2, -0.5])) },
  },
  feet: { left: foot(AL, 'left'), right: foot(AR, 'right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export const probe = { CAL, P0, KR, PALM_PT, WR_L, WR_R, SL, SR, armL: Math.hypot(...sub(WR_L, SL)) };
export default {
  id: 'h-revolved-chair', name: '扭转椅子式', nameEn: 'Revolved Chair Pose',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quads', 'glutes', 'obliques'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-0.75, 0.2, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 172 }], allowContact: ['handL|thighR', 'kneeL|kneeR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
