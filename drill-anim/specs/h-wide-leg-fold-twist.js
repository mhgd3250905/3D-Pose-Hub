// h-wide-leg-fold-twist 宽距前屈扭转（扶砖） (Wide-Leg Forward Fold Twist, lower hand on a yoga block) · fitness-r14 batch 10 (qua, 2026-12-06,
// branch qua/fitness-r14). Very wide stance facing +Z, toes forward and a touch in, both knees straight (177 deg) the whole time; hinge
// forward at the hips, the RIGHT hand rests on a flat yoga block midway between the feet (straight arm), the LEFT arm reaches straight
// up to the ceiling and the chest turns toward the top hand (chest faces body left, +X). The head turns with the chest (rigid).
// Quiet 8 s hold: one still pose (last frame = first frame), as h-revolved-triangle (hark/fitness-r14). The app mirrors the spec for
// the other side.
// Closed form (no solver): pelvis basis = hinge HINGE deg about world X, then PT deg about the trunk axis U (the pelvis follows the turn a
// little), chest a further TW deg about U at the waist. Pelvis z fixed at PZ; (x, y) solved (_fr14q pelvisTwoLegs) so both hip-ankle
// distances equal reach(TH, SH, KNEE). Right wrist = straight arm (elbow ELB) from the right shoulder down to the midline (x = WX), its
// height fixed by the arm length; PZ is bisected so the wrist sits at BLOCK_H + 0.030 (flat V5 palm skin 30 mm under the wrist, as
// h-revolved-triangle). Left wrist straight above the left shoulder. The block (mat prop with block: true, 15 x 23 x 10 cm laid flat,
// as t-tuck-lsit-hold) is set under the lower palm.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { bisect, reach } from './_fb4a-body.mjs';
import { pelvisTwoLegs, bodyX, add, sub, mul, nrm, sg, UA, FA } from './_fr14q.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { FX: 0.60, ANK_Y: 0.084, TOE_IN: 8, HINGE: 80, PT: 20, TW: 50, KNEE: 177, ELB: 176, WX: 0.12, WZ: -0.11, BLOCK_H: 0.10, PALM: 0.030,
  FING: [0, 0, 1], BL: 0.15, BW: 0.23, BZ: 0.07 };
const U = [0, Math.cos(CAL.HINGE * D), Math.sin(CAL.HINGE * D)];                  // trunk axis after the hinge
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE], [r4(U), CAL.PT]] };
const waist = [[r4(U), CAL.TW]];
const AL = [CAL.FX, CAL.ANK_Y, 0], AR = [-CAL.FX, CAL.ANK_Y, 0];
const ARM = reach(UA, FA, CAL.ELB);
const at = pz => { const P = pelvisTwoLegs(hips, AR, AL, CAL.KNEE, CAL.KNEE, pz, 0, 0.75); const B = bodyX(P, hips, waist);
  const SR = B.shoulder('right'), dx = CAL.WX - SR[0], dz = CAL.WZ; return { P, B, SR, SL: B.shoulder('left'), wy: SR[1] - Math.sqrt(ARM * ARM - dx * dx - dz * dz) }; };
export const PZ = bisect(pz => at(pz).wy - (CAL.BLOCK_H + CAL.PALM), -0.3, 0.1);
const G = at(PZ);
export const P0 = r4(G.P);
export const WR_R = r4([CAL.WX, G.wy, G.SR[2] + CAL.WZ]);
export const WR_L = r4([G.SL[0], G.SL[1] + ARM, G.SL[2]]);
export const BLOCK = { x: CAL.WX, z: +(WR_R[2] + CAL.BZ).toFixed(3) };
const foot = (A, heading, s) => ({ mode: 'free', frame: 'world', ankle: r4(A), rot: [[[0, 1, 0], heading]], pole: r4([A[0] + sg(s) * 0.05, 0.6, A[2] + 0.9]) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: r4(nrm(CAL.FING)), normal: [0, -1, 0], pole: r4(add(G.SR, [-0.15, -0.2, -0.4])) },
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [0, 1, 0], normal: [1, 0, 0], pole: r4(add(G.SL, [0.1, 0.2, -0.5])) },
  },
  feet: { left: foot(AL, -CAL.TOE_IN, 'left'), right: foot(AR, CAL.TOE_IN, 'right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export const probe = { CAL, PZ, P0, WR_R, WR_L, BLOCK, SR: G.SR, SL: G.SL };
export default {
  id: 'h-wide-leg-fold-twist', name: '宽距前屈扭转（扶砖）', nameEn: 'Wide-Leg Forward Fold Twist (Block)',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'adductors', 'obliques'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.75, 0.2, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', block: true, required: true, role: 'yoga-block', at: [BLOCK.x, CAL.BLOCK_H, BLOCK.z], size: [CAL.BL, CAL.BW, CAL.BLOCK_H], colour: '#c9a26a', edgeColour: '#b48d58' }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
