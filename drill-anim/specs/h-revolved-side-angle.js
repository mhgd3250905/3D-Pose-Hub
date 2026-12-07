// h-revolved-side-angle 扭转侧角式（扶砖） (Revolved Side Angle, lower hand on a yoga block) · fitness-r14 batch 12 (qua, 2026-12-06,
// branch qua/fitness-r14). Long split stance: RIGHT foot forward and flat, right knee bent about 90 deg with the shin about vertical;
// LEFT leg straight behind (knee >= 172 deg) with the left heel lifted (toes on the floor). The trunk leans forward over the front
// thigh and turns toward the front leg (chest faces body right, -X); the LEFT (other-side) hand crosses over the front leg and rests,
// arm straight, on a flat yoga block outside the right foot; the RIGHT arm reaches straight up. The head turns with the chest (rigid).
// Quiet 8 s hold: one still pose (last frame = first frame), as h-revolved-triangle (hark/fitness-r14) / h-wide-leg-fold-twist.
// The app mirrors the spec for the other side.
// Closed form (no solver): pelvis basis = lean LEAN deg about world X, then PT deg about the trunk axis U; chest a further TW deg
// about U at the waist. Front leg: knee straight above the front ankle (+KZ), hip TH behind the knee and HY above it (thigh about
// level), so the pelvis follows from the right hip. Back leg: engine 'floor' foot on its toe tip with pitch PIT (ankle at
// footT(PIT) = ANK_H cos p + TOE sin p, h-frog-jump round 2), ankle z solved so the left hip-ankle distance is reach(TH, SH, KB).
// Left wrist: straight arm (elbow ELB) from the left shoulder to the point WX (outside the right foot) / WZ, at block top + PALM;
// LEAN is solved (bisect) so that the straight arm reaches it exactly. Right wrist straight above the right shoulder.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { bisect, reach } from './_fb4a-body.mjs';
import { bodyX, add, sub, mul, nrm, len, sg, TH, SH, UA, FA } from './_fr14q.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { AR: [-0.16, 0.084, 0], KZ: 0.03, HY: 0.10, HX: 0.08, PT: -20, TW: -90, YAW: -20, CH: 45, PIT: 45, TOE: 0.224, ANK_H: 0.084, BX: 0.06, KB: 177.5,
  ELB: 176, ELB_R: 174, WX: -0.33, WZ: 0.12, BLOCK_H: 0.23, PALM: 0.030, BL: 0.15, BW: 0.10, BZ: 0.067, HDG_B: 4 };
const AR = CAL.AR;
const KR0 = [AR[0], AR[1] + SH, AR[2] + CAL.KZ];
const HR0 = [KR0[0] + CAL.HX, KR0[1] + CAL.HY, KR0[2] - Math.sqrt(TH * TH - CAL.HY * CAL.HY - CAL.HX * CAL.HX)];
const ARM = reach(UA, FA, CAL.ELB);
const WY = CAL.BLOCK_H + CAL.PALM;
const rotA = (v, a, deg) => { const k = nrm(a), c = Math.cos(deg * D), sn = Math.sin(deg * D), kd = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const kx = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [0, 1, 2].map(i => v[i] * c + kx[i] * sn + k[i] * kd * (1 - c)); };
const frame = lean => {                                                         // lean = pelvis lean + CH (waist flexion)
  const lp = lean - CAL.CH, U = [0, Math.cos(lp * D), Math.sin(lp * D)];
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +lp.toFixed(4)], [r4(U), CAL.PT], [[0, 1, 0], CAL.YAW]] };
  const Xw = rotA(rotA([1, 0, 0], U, CAL.PT), [0, 1, 0], CAL.YAW);                // pelvis left-right axis in the world
  const Uw = rotA(rotA(U, [0, 1, 0], CAL.YAW), Xw, CAL.CH);                       // trunk axis above the waist
  const waist = [[r4(Xw), CAL.CH], [r4(Uw), CAL.TW]];
  const P = sub(HR0, bodyX([0, 0, 0], hips).hip('right'));
  const B = bodyX(P, hips, waist);
  return { U, hips, waist, P, B, SL: B.shoulder('left'), SR: B.shoulder('right') };
};
const wristZ = SL => AR[2] + CAL.WZ;
export const LEAN = bisect(l => { const G = frame(l); return len(sub(G.SL, [CAL.WX, WY, wristZ(G.SL)])) - ARM; }, 40, 85);
const G = frame(LEAN);
export const P0 = r4(G.P);
const HL = G.B.hip('left');
const footT = p => CAL.ANK_H * Math.cos(p * D) + CAL.TOE * Math.sin(p * D);
const AY = footT(CAL.PIT);
export const AZ = bisect(z => len(sub(HL, [CAL.BX, AY, z])) - reach(TH, SH, CAL.KB), -2.0, HL[2] - 0.2);
export const AL = r4([CAL.BX, AY, AZ]);
export const WR_L = r4([CAL.WX, WY, wristZ(G.SL)]);
export const WR_R = r4([G.SR[0], G.SR[1] + reach(UA, FA, CAL.ELB_R), G.SR[2]]);
export const BLOCK = { x: CAL.WX, z: +(WR_L[2] + CAL.BZ).toFixed(3) };
const P = build(DUR, {
  pelvis: P0, hips: G.hips, chest: { waist: G.waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: WR_L, finger: [0, 0, 1], normal: [0, -1, 0], pole: r4(add(G.SL, [-0.2, 0.1, 0.3])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [0, 1, 0], normal: [-1, 0, 0], pole: r4(add(G.SR, [-0.1, 0.2, -0.5])) },
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: r4(AR), rot: [[[0, 1, 0], 0]], pole: r4([AR[0], 0.6, AR[2] + 1]) },
    left: { mode: 'floor', heading: CAL.HDG_B, at: r4([AL[0], AL[2]]), lift: 0, pitch: CAL.PIT, pole: r4([CAL.BX + 0.02, -0.3, (HL[2] + AZ) / 2 + 0.3]) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export const probe = { CAL, LEAN, P0, HL, AL, WR_L, WR_R, SL: G.SL, SR: G.SR, BLOCK };
export default {
  id: 'h-revolved-side-angle', name: '扭转侧角式（扶砖）', nameEn: 'Revolved Side Angle (Block)',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quads', 'glutes', 'obliques'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-0.9, 0.2, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', block: true, required: true, role: 'yoga-block', at: [BLOCK.x, CAL.BLOCK_H, BLOCK.z], size: [CAL.BL, CAL.BW, CAL.BLOCK_H], colour: '#c9a26a', edgeColour: '#b48d58' }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
