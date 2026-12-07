// h-revolved-triangle 扭转三角式（扶砖） (Revolved Triangle, lower hand on a yoga block) · fitness-r14 batch 10 (2026-12-06, sandbox draft, Hark).
// Split stance about one leg length long: LEFT foot forward pointing ahead, RIGHT foot behind turned out 30 deg, both feet flat, both
// knees straight. Hinge forward over the front leg until the trunk is a little above level, then turn the trunk toward the front
// leg (pelvis turned PT deg, chest a further TW deg at the waist) so the chest faces the left side; the RIGHT (other-side) hand rests
// on a yoga block outside the left front foot with a straight arm, the LEFT arm reaches straight up to the ceiling. The head turns
// with the chest (rigid). Quiet 8 s hold: one still pose (last frame = first frame). The app mirrors the spec for the other side.
// Closed form (h-pyramid-pose legs): pelvis basis = hinge HINGE deg about world X, then PT deg about the trunk axis; pelvis x fixed
// at PX (a little over the front leg), (y, z) solved so both hip-ankle distances equal LEG = reach(TH, SH, KNEE). Right wrist =
// right shoulder + reach(UA, FA, ELB) tipped OUT deg outward (+X) from straight down so the palm lands outside the front foot;
// left wrist straight above the left shoulder. The block (props wall box, as h-half-moon-pose) is set under the lower palm.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, len, nrm, bisect, bodyX, reach, sg, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { HINGE: 75, PT: 20, TW: 50, FXL: 0.05, FXR: -0.05, FZ: 0.42, PX: 0.04, KNEE: 177, BACK_OUT: 30, ANK_Y: 0.084, ELB: 176, OUT: 21,
  FING: [0.3, 0, 1] };
const LEG = reach(TH, SH, CAL.KNEE);
const U = [0, Math.cos(CAL.HINGE * D), Math.sin(CAL.HINGE * D)];                  // trunk axis after the hinge
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE], [r4(U), CAL.PT]] };
const waist = [[r4(U), CAL.TW]];
const AL = [CAL.FXL, CAL.ANK_Y, CAL.FZ], AR = [CAL.FXR, CAL.ANK_Y, -CAL.FZ];
const yFor = z => bisect(y => len(sub(bodyX([CAL.PX, y, z], hips).hip('left'), AL)) - LEG, 0.3, 1.2);
const PZ = bisect(z => len(sub(bodyX([CAL.PX, yFor(z), z], hips).hip('right'), AR)) - LEG, -0.1, 0.35);
export const P0 = r4([CAL.PX, yFor(PZ), PZ]);
const B = bodyX(P0, hips, waist);
const SL = B.shoulder('left'), SR = B.shoulder('right');
const ARM = reach(UA, FA, CAL.ELB);
export const WR_R = r4(add(SR, mul([Math.sin(CAL.OUT * D), -Math.cos(CAL.OUT * D), 0], ARM)));
export const WR_L = r4([SL[0], SL[1] + ARM, SL[2]]);
// V5 palm sits 25 mm below the wrist and 67 mm toward the fingers when the hand is flat; palm skin 5 mm under the palm joint
const FN = nrm(CAL.FING);
export const BLOCK = { w: 0.10, d: 0.15, h: +(WR_R[1] - 0.030).toFixed(3), x: +(WR_R[0] + 0.067 * FN[0]).toFixed(3), z: +(WR_R[2] + 0.067 * FN[2]).toFixed(3) };
const foot = (A, heading, s) => ({ mode: 'free', frame: 'world', ankle: r4(A), rot: [[[0, 1, 0], heading]], pole: r4([A[0] + sg(s) * 0.05, 0.6, A[2] + 0.9]) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: r4(FN), normal: [0, -1, 0], pole: r4(add(SR, [0.1, -0.2, -0.5])) },
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [0, 1, 0], normal: [1, 0, 0], pole: r4(add(SL, [0.1, 0.2, -0.5])) },
  },
  feet: { left: foot(AL, 0, 'left'), right: foot(AR, -CAL.BACK_OUT, 'right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-revolved-triangle', name: '扭转三角式（扶砖）', nameEn: 'Revolved Triangle (Block)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'obliques'], side: 'left', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [1, 0.2, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 2,
  props: [{ type: 'wall', at: [BLOCK.x, 0, BLOCK.z], size: [BLOCK.w, BLOCK.h, BLOCK.d], base: '#f2b8c6', rimK: 0.3 }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handR', when: 'always' }], straight: [], allowContact: [] },
};
