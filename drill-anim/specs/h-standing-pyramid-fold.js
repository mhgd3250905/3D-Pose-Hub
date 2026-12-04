// h-standing-pyramid-fold 扶砖金字塔式前屈 (pyramid forward fold, hands on two blocks) · fitness-b9 (Hark, 2026-12-04, branch
// qua/fitness-b9-hark). Split stance: right foot forward pointing ahead, left foot about 90 cm behind turned out ~30 deg, both heels
// down, both legs straight, hips square to the front. Hinge at the hips over the front leg with a long flat back until the trunk is a
// little past level, head and neck in line with the trunk, and rest both palms flat on two yoga blocks (standing tall, 23 cm) on
// either side of the front foot, arms long. Quiet 8 s hold (the loop is one still pose: last frame = first frame).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver: pelvis turned HINGE deg about
// world X (pelvis-chest-head one rigid flat-back line, neck neutral); pelvis (y, z) solved so both hip-ankle distances equal LEG
// (straight knees; nested bisection). Hands: 'fingertips' hand mode on the block tops (as t-tuck-lsit-hold, main), placed under the
// shoulders and moved forward until the shoulder-wrist distance is REACH x (upper arm + forearm), so the hub IK keeps the elbows soft
// instead of clamping the wrists. Blocks = mat props with block:true (measured as boxes by the check).
// Round 2: round 1 (REACH 0.965, elbows 170 deg) read V5 elbow pinch 0.837 with a V5 elbow twist of L +10.7 / R -10.7 deg: hub
// forearm roll elbowTwist = -side x ETW cancels it (as the b8 band row) and REACH 0.965 -> 0.98 straightens the arms a little.
// Round 3: twist cancelled in round 2 (V5 twist 0) but the pinch only rose to 0.841: the elbows stayed at 170 deg because the
// shoulder sat higher above the block top than the arm length, so the hands landed straight under the shoulders with bent elbows.
// HINGE 95 -> 99 deg lowers the shoulders ~3 cm and REACH 0.99 puts the hands a little ahead of the shoulders on straight arms.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { len, sub, bisect, bodyX } from './_fb3h-body.mjs';

const DUR = 8;
export const CAL = { HINGE: 99, FX: 0.10, FZ: 0.45, ANK_Y: 0.084, LEG: 0.824, BACK_OUT: 30, BH: 0.229, REACH: 0.99, ETW: 10.7, WRIST_UP: 0.035, HX: 0.20, HAND_CLEAR: 0.0055 };
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE]] };
const AR = [-CAL.FX, CAL.ANK_Y, CAL.FZ], AL = [CAL.FX, CAL.ANK_Y, -CAL.FZ];
const yFor = z => bisect(y => len(sub(bodyX([0, y, z], hips).hip('right'), AR)) - CAL.LEG, 0.3, 1.2);
const PZ = bisect(z => len(sub(bodyX([0, yFor(z), z], hips).hip('left'), AL)) - CAL.LEG, -0.25, 0.25);
export const P0 = [0, yFor(PZ), PZ];
const B = bodyX(P0, hips);
// hand spot: under the shoulder, then forward until the wrist (WRIST_UP above the block top) is REACH x arm length away
export const handAt = s => { const S = B.shoulder(s), dy = S[1] - (CAL.BH + CAL.WRIST_UP), r = CAL.REACH * (UA + FA);
  const dz = Math.sqrt(Math.max(0, r * r - dy * dy)); return [sg(s) * CAL.HX, S[2] + dz]; };
const blockHand = s => { const [x, z] = handAt(s); return { mode: 'fingertips', at: r4([x, z]), floor: CAL.BH, clear: CAL.HAND_CLEAR, finger: [sg(s) * 0.12, 0, 1],
  normal: [0, -1, 0], poleUp: [sg(s) * 0.3, 0.3, -1], elbowTwist: +(-sg(s) * CAL.ETW).toFixed(3) }; };
const foot = (A, heading, s) => ({ mode: 'free', frame: 'world', ankle: r4(A), rot: [[[0, 1, 0], heading]], pole: r4([A[0] + sg(s) * 0.05, 0.6, A[2] + 0.9]) });
const P = build(DUR, {
  pelvis: r4(P0), hips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: blockHand('left'), right: blockHand('right') },
  feet: { right: foot(AR, 0, 'right'), left: foot(AL, CAL.BACK_OUT, 'left') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export const probe = { P0, handAt, shoulder: s => B.shoulder(s) };
const block = s => { const [x, z] = handAt(s); return { type: 'mat', block: true, at: r4([x, CAL.BH, z]), size: [0.102, 0.152, CAL.BH], colour: '#c9a26a', edgeColour: '#b48d58' }; };
export default {
  id: 'h-standing-pyramid-fold', name: '扶砖金字塔式前屈', nameEn: 'Pyramid Forward Fold on Blocks',
  sourceBatch: 'fitness-b9',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'calves'], side: 'right', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-0.95, 0.15, 0.3], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftHeel', 'rightHeel'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [block('right'), block('left')],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
