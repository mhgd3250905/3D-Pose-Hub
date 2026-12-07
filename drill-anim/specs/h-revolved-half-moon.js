// h-revolved-half-moon 扭转半月式（扶砖） (Revolved Half Moon, lower hand on a yoga block) · fitness-r14 batch 13 (qua, 2026-12-06,
// branch qua/fitness-r14-l2). Standing on the RIGHT leg (knee straight, foot flat pointing ahead +Z); the trunk hinges forward to
// about level and turns toward the standing leg (chest faces body right, -X); the LEFT leg is lifted straight behind to hip height
// (hips kept about square to the floor, toes pointing down); the LEFT (other-side) hand rests, arm straight, on a yoga block standing
// on its tall side in front of the standing foot; the RIGHT arm reaches straight up. The head turns with the chest (rigid).
// Quiet 8 s hold: one still pose (last frame = first frame), as h-revolved-side-angle / h-revolved-triangle (hark/fitness-r14).
// The app mirrors the spec for the other side.
// Closed form (no solver): pelvis basis = hinge HINGE deg about world X, then PT deg about the trunk axis U; chest a further TW deg
// about U at the waist. The pelvis is placed so the right hip sits RHZ behind / straight above the right ankle at LEG = reach(TH,
// SH, KNEE). Left wrist = left shoulder + reach(UA, FA, ELB) tipped OUT deg toward the standing side (-X, h-revolved-triangle's
// 21 deg) and BACK deg toward the standing foot; HINGE is solved (bisect) so that wrist sits at block top + PALM. Left ankle = left
// hip + LEG_L straight back (-Z, yawed LYAW toward +X) with its height equal to the hip (LIFT solved). Right wrist straight above
// the right shoulder. Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { bisect, reach } from './_fb4a-body.mjs';
import { bodyX, add, sub, mul, nrm, len, TH, SH, UA, FA } from './_fr14q.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { AR: [-0.09, 0.084, 0], RHZ: 0.0, KNEE: 177, KNEE_L: 177, PT: -8, TW: -80, OUT: 21, BACK: 8, LYAW: 2, LIFT_DY: 0,
  ELB: 176, ELB_R: 175, BLOCK_H: 0.23, PALM: 0.030, BL: 0.10, BW: 0.15, BZ: 0.067 };
const AR = CAL.AR;
const LEG = reach(TH, SH, CAL.KNEE), LEG_L = reach(TH, SH, CAL.KNEE_L);
const ARM = reach(UA, FA, CAL.ELB);
const WY = CAL.BLOCK_H + CAL.PALM;
const rotA = (v, a, deg) => { const k = nrm(a), c = Math.cos(deg * D), sn = Math.sin(deg * D), kd = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const kx = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [0, 1, 2].map(i => v[i] * c + kx[i] * sn + k[i] * kd * (1 - c)); };
const ARMDIR = nrm([-Math.sin(CAL.OUT * D), -Math.cos(CAL.OUT * D) * Math.cos(CAL.BACK * D), -Math.sin(CAL.BACK * D)]);
const frame = hinge => {
  const U = [0, Math.cos(hinge * D), Math.sin(hinge * D)];
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +hinge.toFixed(4)], [r4(U), CAL.PT]] };
  const waist = [[r4(U), CAL.TW]];
  const HR = [AR[0] + 0, AR[1] + Math.sqrt(LEG * LEG - CAL.RHZ * CAL.RHZ), AR[2] - CAL.RHZ];
  const P = sub(HR, bodyX([0, 0, 0], hips).hip('right'));
  // keep the right hip straight above the ankle in x as well (pelvis x follows)
  const B = bodyX(P, hips, waist);
  return { U, hips, waist, P, B, SL: B.shoulder('left'), SR: B.shoulder('right') };
};
export const HINGE = bisect(h => frame(h).SL[1] + ARM * ARMDIR[1] - WY, 60, 110);
const G = frame(HINGE);
export const P0 = r4(G.P);
const HL = G.B.hip('left');
export const WR_L = r4(add(G.SL, mul(ARMDIR, ARM)));
export const WR_R = r4([G.SR[0], G.SR[1] + reach(UA, FA, CAL.ELB_R), G.SR[2]]);
const LH = HL[1] + CAL.LIFT_DY - HL[1];                                              // ankle height relative to the hip
const LHZ = Math.sqrt(LEG_L * LEG_L - LH * LH);
export const AL = r4([HL[0] + LHZ * Math.sin(CAL.LYAW * D), HL[1] + LH, HL[2] - LHZ * Math.cos(CAL.LYAW * D)]);
export const BLOCK = { x: WR_L[0], z: +(WR_L[2] + CAL.BZ).toFixed(3) };
const P = build(DUR, {
  pelvis: P0, hips: G.hips, chest: { waist: G.waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [0, 0, 1], normal: [0, -1, 0], pole: r4(add(G.SL, [-0.2, 0.0, 0.4])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [0, 1, 0], normal: [-1, 0, 0], pole: r4(add(G.SR, [-0.1, 0.2, 0.5])) },
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: r4(AR), rot: [[[0, 1, 0], 0]], pole: r4([AR[0], 0.6, AR[2] + 1]) },
    left: { mode: 'free', frame: 'world', ankle: AL, rot: [[[1, 0, 0], 90]], pole: r4(add(mul(add(HL, AL), 0.5), [0, -0.8, 0])) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export const probe = { CAL, HINGE, P0, HL, AL, WR_L, WR_R, SL: G.SL, SR: G.SR, BLOCK, HR: G.B.hip('right') };
export default {
  id: 'h-revolved-half-moon', name: '扭转半月式（扶砖）', nameEn: 'Revolved Half Moon (Block)',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'glutes', 'obliques'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-0.9, 0.2, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', block: true, required: true, role: 'yoga-block', at: [BLOCK.x, CAL.BLOCK_H, BLOCK.z], size: [CAL.BL, CAL.BW, CAL.BLOCK_H], colour: '#c9a26a', edgeColour: '#b48d58' }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
