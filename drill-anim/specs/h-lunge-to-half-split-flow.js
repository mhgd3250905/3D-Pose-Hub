// h-lunge-to-half-split-flow 低弓步↔半劈叉往返 (Low Lunge to Half Split Flow, hands on blocks) · fitness-r14 batch 15 (qua,
// 2026-12-06, branch qua/fitness-r14).
// LEFT knee down on the mat (shin and instep flat), RIGHT foot forward. Both palms rest flat on two yoga blocks (tall side, 23 cm)
// either side of the front foot. Low lunge: the hips glide forward and down, the front foot flat, the front knee bent (front of the
// back hip opens) - hold 2 s. Then the hips sit back until they are straight above the back knee, the front knee straightens
// (>= 172 deg) and the toes lift (heel on the mat, toes up) with the chest hinging forward over the front leg - hold 2 s. Back and
// forth slowly. Unilateral: right foot forward shown (the app mirrors for the other side).
// Not n-half-split (static half split only), not s-lizard (static lizard / low lunge with hips sinking), not
// h-half-kneeling-hip-rock (upright trunk, hands on the waist, front knee stays bent): two static positions flowing back and forth,
// as h-plank-to-down-dog.
// r14 overlap fix (Hark, 2026-12-06): low lunge less deep (back thigh 28 deg, pelvis tilt 8 deg, front knee ~121 deg), blocks 10 cm
// further back (BZ -0.32), farther arm 175 deg, back-thigh angle on s^AP (AP 0.7) so the hips travel back first: belly off the front thigh.
// Closed form, no solver. Phase s(t): 0 = low lunge, 1 = half split. The back thigh pivots about the fixed back knee K (angle A from
// vertical, + = hips forward), so the left hip = K + TH * (0, cos A, sin A); the pelvis tilts forward TILT about world X; the chest
// adds WAIST at the waist, solved per frame (bisect) so the farther shoulder sits ARM(ELB) from its block-top wrist. The front foot pivots
// about its heel (fixed point): floor mode, toes-up pitch FP(s) (0 -> -FPS), ankle xz from the heel. The front heel is placed so the
// right hip reaches the split ankle with the knee at KNEE_S. Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { bisect, ez, lerp } from './_fb4a-body.mjs';
import { bodyX, add, sub, mul, nrm, len, TH, SH, UA, FA, D2R, legLen } from './_fr14q.mjs';

const DUR = 7;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { KX: 0.0815, KY: 0.054, KY_S: 0.054, AY: 0.036, FOOT: 161.8, A_L: 28, A_S: 0, TILT_L: 8, TILT_S: 50, KNEE_S: 173,
  FPS: 62, HB: 0.048, HD: 0.084, FX: -0.12, ELB: 175, BH: 0.23, PALM: 0.03, BL: 0.10, BW: 0.15, BXI: 0.065, BXO: 0.17, BZ: -0.32, AP: 0.7, TP: 1 };
// transition shaping (r14 overlap fix): back-thigh angle follows s^AP, pelvis tilt follows s^TP (1 = linear)
const aS = s => Math.pow(s, CAL.AP), tS = s => Math.pow(s, CAL.TP);
// phase: lunge hold 6.0-7.0 / 0-1.0 (2 s), to split 1.0-2.5, split hold 2.5-4.5 (2 s), back 4.5-6.0
export const sOf = t => t < 1.0 ? 0 : t < 2.5 ? ez((t - 1.0) / 1.5) : t < 4.5 ? 1 : t < 6.0 ? 1 - ez((t - 4.5) / 1.5) : 0;
const K = [CAL.KX, CAL.KY, 0];
const kneeAt = s => [CAL.KX, lerp(CAL.KY, CAL.KY_S, s), 0];
const AL = [CAL.KX, CAL.AY, -Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2)];
const hipsOf = s => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +lerp(CAL.TILT_L, CAL.TILT_S, tS(s)).toFixed(4)]] });
function pelvisOf(s) {
  const a = lerp(CAL.A_L, CAL.A_S, aS(s)) * D2R, k = kneeAt(s);
  const HL = add(k, [0, TH * Math.cos(a), TH * Math.sin(a)]);
  const h = hipsOf(s);
  return { P: sub(HL, bodyX([0, 0, 0], h).hip('left')), h, HL };
}
// front foot: heel fixed; ankle from heel for pitch p (deg, + = toes down)
const ankleFromHeel = (H, p) => [H[0], 0, H[2] + CAL.HD * Math.sin(p * D2R) + CAL.HB * Math.cos(p * D2R)];
const ankleY = p => CAL.HD * Math.cos(p * D2R) - CAL.HB * Math.sin(p * D2R);   // heel on the floor
// split: right hip -> ankle = legLen(KNEE_S); solve heel z
const SPL = pelvisOf(1), HR_S = bodyX(SPL.P, SPL.h).hip('right');
const yA = ankleY(-CAL.FPS);
export const HEEL = [CAL.FX, 0, 0];
{ const dy = HR_S[1] - yA, dx = HR_S[0] - CAL.FX, L = legLen(CAL.KNEE_S); const az = HR_S[2] + Math.sqrt(L * L - dy * dy - dx * dx);
  HEEL[2] = az - (CAL.HD * Math.sin(-CAL.FPS * D2R) + CAL.HB * Math.cos(-CAL.FPS * D2R)); }
const fpOf = s => -CAL.FPS * s;
// blocks beside the front foot (inside +X / outside -X), centred BZ from the flat-foot ankle (beside the heel / lower shin: the
// rig's arm reach, as n-half-split, whose blocks sit 23 cm behind the front ankle)
const A_FLAT = ankleFromHeel(HEEL, 0);
export const BLK = { zi: +(A_FLAT[2] + CAL.BZ).toFixed(4), xi: +(CAL.FX + CAL.BXI + CAL.BL / 2).toFixed(4), xo: +(CAL.FX - CAL.BXO - CAL.BL / 2).toFixed(4) };
const WR = { left: [BLK.xi, CAL.BH + CAL.PALM, BLK.zi], right: [BLK.xo, CAL.BH + CAL.PALM, BLK.zi] };
const ARM = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
// waist bend so the farther shoulder-wrist distance = ARM (the other arm bends a little more)
function waistOf(s) {
  const { P, h } = pelvisOf(s);
  const f = w => { const B = bodyX(P, h, [[[1, 0, 0], w]]); return Math.max(len(sub(B.shoulder('left'), WR.left)), len(sub(B.shoulder('right'), WR.right))) - ARM; };
  return bisect(f, -20, 80);
}
const N = 211, WT = Array.from({ length: N }, (_, i) => waistOf(i / (N - 1)));
const wOf = s => { const x = s * (N - 1), i = Math.min(N - 2, Math.floor(x)); return WT[i] + (WT[i + 1] - WT[i]) * (x - i); };
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(sOf(t)).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +lerp(CAL.TILT_L, CAL.TILT_S, tS(sOf(t))).toFixed(4)]] },
  chest: { waist: [[[1, 0, 0], t => +wOf(sOf(t)).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(WR.left), finger: [0.05, 0, 1], normal: [0, -1, 0], pole: t => r4(add(pelvisOf(sOf(t)).HL, [0.45, 0.3, 0.1])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: r4(WR.right), finger: [-0.05, 0, 1], normal: [0, -1, 0], pole: t => r4(add(pelvisOf(sOf(t)).HL, [-0.6, 0.3, 0.1])) },
  },
  feet: {
    right: { mode: 'floor', at: t => { const A = ankleFromHeel(HEEL, fpOf(sOf(t))); return r4([A[0], A[2]]); }, heading: 0, pitch: t => +fpOf(sOf(t)).toFixed(3),
      pole: t => r4([CAL.FX, 1.0, HEEL[2] + 0.2 - 0.3 * sOf(t)]) },
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [[[1, 0, 0], CAL.FOOT]], pole: [CAL.KX, 0.0, 0.40] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { split: sOf });
export const probe = { CAL, sOf, pelvisOf, waistOf, wOf, HEEL, BLK, WR, AL, K, ARM, HR_S, A_FLAT, legLen };
export default {
  id: 'h-lunge-to-half-split-flow', name: '低弓步↔半劈叉往返', nameEn: 'Low Lunge to Half Split Flow',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hamstrings', 'hip-flexors'], side: 'both', pulseTrack: 'split', pulseBase: 0.4 },
  camera: { dir: [-1, 0.25, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 3.5, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 3.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: ['xi', 'xo'].map(k => ({ type: 'mat', block: true, required: true, role: 'yoga-block', at: [BLK[k], CAL.BH, BLK.zi], size: [CAL.BL, CAL.BW, CAL.BH], colour: '#c9a26a', edgeColour: '#b48d58' })),
  keyFrames: [0.5, 1.75, 3.5, 5.25],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172, when: [2.5, 4.5] }],
    // real contacts: back knee / shin / instep on the mat; front foot on the mat (whole sole in the lunge -> heel only in the half
    // split, switching during each transition); both palms on the blocks
    allowContact: ['knee|mat', 'foot|mat', 'handL|block', 'handR|block'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
