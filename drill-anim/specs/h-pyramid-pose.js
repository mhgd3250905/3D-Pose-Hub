// h-pyramid-pose 加强侧伸展式（金字塔式） (Pyramid Pose, hands on hips) · fitness-r14 batch 6 (2026-12-06, sandbox draft, Hark).
// Split stance about one leg length long: LEFT foot forward pointing ahead, right foot behind turned out ~30 deg, both feet flat
// (heels down), both legs straight, hips square to the front, hands on the hips. Hinge at the hips over the front leg with a long
// flat back until the trunk is about level, neck in line with the trunk. Quiet 8 s hold: the loop is one still pose (last frame =
// first frame). The app mirrors the spec for the right-leg-forward side.
// Built from the fitness-b9 h-standing-pyramid-fold attempt (qua/fitness-b9-hark, skipped there for a V5 elbow pinch with the hands
// on blocks): same closed-form legs (pelvis turned HINGE deg about world X, pelvis (y, z) solved so both hip-ankle distances equal
// LEG = straight knees), feet swapped to left-forward, hands moved to the hips (h-jump-lunge hip hand, no touch fitting) so no arm
// reaches for the floor. Round 2: LEG 0.824 read knees 171.1 -> LEG = reach(TH, SH, 178); hip hands 14 mm wider (forearm-torso clip 34 mm). Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { sg, len, sub, bisect, bodyX, reach, TH, SH } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { HINGE: 88, FX: 0.10, FZ: 0.44, ANK_Y: 0.084, LEG: reach(TH, SH, 178), BACK_OUT: 30 };
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE]] };
const AL = [CAL.FX, CAL.ANK_Y, CAL.FZ], AR = [-CAL.FX, CAL.ANK_Y, -CAL.FZ];
const yFor = z => bisect(y => len(sub(bodyX([0, y, z], hips).hip('left'), AL)) - CAL.LEG, 0.3, 1.2);
const PZ = bisect(z => len(sub(bodyX([0, yFor(z), z], hips).hip('right'), AR)) - CAL.LEG, -0.25, 0.25);
export const P0 = [0, yFor(PZ), PZ];
const hipHand = s => ({ mode: 'free', frame: 'hips', palmAt: [sg(s) * 0.166, 1.108970171859, 0.033045798312], finger: [-sg(s) * 0.05, -0.35, 0.94], normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.75, 1.1, -0.35] });
const foot = (A, heading, s) => ({ mode: 'free', frame: 'world', ankle: r4(A), rot: [[[0, 1, 0], heading]], pole: r4([A[0] + sg(s) * 0.05, 0.6, A[2] + 0.9]) });
const P = build(DUR, {
  pelvis: r4(P0), hips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hipHand('left'), right: hipHand('right') },
  feet: { left: foot(AL, 0, 'left'), right: foot(AR, -CAL.BACK_OUT, 'right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-pyramid-pose', name: '加强侧伸展式（金字塔式）', nameEn: 'Pyramid Pose',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'calves'], side: 'left', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.95, 0.18, 0.3], fit: ['head', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 520 },
  stillAt: 2, props: [],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: ['handR|torso', 'forearmR|torso', 'handL|torso', 'forearmL|torso'] },
};
