// h-triangle-stretch 站姿三角式拉伸 (standing triangle stretch) · fitness-r14 (qua, 2026-12-06, branch qua/fitness-r14).
// Wide stance facing the camera, right foot turned out 90 deg (toes to body right), left foot turned in a little; both knees straight
// the whole time. Arms out to a T, then the trunk tips sideways over the right leg, the right hand comes down onto the front of the
// right shin and the left arm reaches straight up, both arms in one vertical line; hold, then come back up to the T. Right side shown
// (startingSide right); the left side is the mirror.
// 10 s loop: still 0-0.6, tip down 0.6-3.0, hold 3.0-7.0, up 7.0-9.4, still 9.4-10; t = 0 = 10 s (loop closes).
// Closed form, no solver:
//   - feet: free world ankles (right AR, toes out TOER deg; left AL, toes in TOEL deg), knee poles over the toes;
//   - trunk: pelvis tipped THP * e deg and the chest a further THW * e deg about world Z (toward body right), e = tip progress;
//     the pelvis (x, y) is solved every frame so both legs keep knee KNEE (both straight);
//   - THP / THW scale: the final total tip is solved so the straight right arm (elbow ELB) lands the wrist on the shin target
//     (SHIN of the way from knee to ankle, HZ in front of the shin, HY above it);
//   - arms: two-bone chains in chest coordinates; the right arm turns from the T (rest -X) to the shin target, the left from the T to
//     world straight up (converted into chest coordinates). Palms: down in the T, the right palm turns back onto the shin, the left
//     turns to face the camera.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { win, bisect, slerpV } from './_fb3h-body.mjs';
import { D2R, ANK_Y, legLen, pelvisTwoLegs, armTo, handOf, REST, TH, SH, UA, FA, sg, r4, add, sub, mul, nrm, len, bodyX, midJoint, rotV } from './_fr14q.mjs';

const DUR = 10;
export const CAL = { ARX: -0.58, ALX: 0.47, AZ: 0.02, TOER: -90, TOEL: -12, KNEE: 176, SPLIT: 0.55, ELB: 176, SHIN: 0.12, HZ: 0.081, HY: 0.0, PZ: 0.0 };
const ph = t => ((t % DUR) + DUR) % DUR;
export const eOf = t => { const x = ph(t); return x < 5 ? win(x, 0.6, 3.0) : 1 - win(x, 7.0, 9.4); };
const AR = [CAL.ARX, ANK_Y, CAL.AZ], AL = [CAL.ALX, ANK_Y, CAL.AZ];
const Z = [0, 0, 1];
const hipsAt = thp => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[Z, thp]] });
const waistAt = thw => [[Z, thw]];
export function bodyAt(th) {
  const thp = th * CAL.SPLIT, thw = th * (1 - CAL.SPLIT), hips = hipsAt(thp);
  const P = pelvisTwoLegs(hips, AR, AL, CAL.KNEE, CAL.KNEE, CAL.PZ, 0, 0.8);
  const B = bodyX(P, hips, waistAt(thw));
  const toChest = w => add(REST.waist, rotV(sub(w, B.W), Z, -th));   // world point -> chest (rest) coordinates
  const dirChest = v => rotV(v, Z, -th);
  return { th, thp, thw, P, hips, B, toChest, dirChest };
}
// right-shin target (world): knee from the hub-style two-bone chain with the pole over the toes
export function shinTarget(b) {
  const H = b.B.hip('right'), K = midJoint(H, AR, TH, SH, [AR[0] - 1, 0.45, AR[2]]);
  const p = add(K, mul(sub(AR, K), CAL.SHIN));
  return add(p, [0, CAL.HY, CAL.HZ]);
}
const ARM = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
const gap = th => { const b = bodyAt(th); return len(sub(b.B.shoulder('right'), shinTarget(b))) - ARM; };
export const TH_F = bisect(gap, 25, 85);
const BF = bodyAt(TH_F);
const WT_C = BF.toChest(shinTarget(BF));                                 // final right wrist, chest coords
const U_R1 = nrm(sub(WT_C, REST.shoulder('right'))), U_R0 = [-1, 0, 0];
const U_L1 = nrm(BF.dirChest([0, 1, 0])), U_L0 = [1, 0, 0];
export const bodyOf = t => bodyAt(TH_F * eOf(t));
export const armR = s => t => {
  const e = eOf(t), S = REST.shoulder(s), right = s === 'right';
  const u = right ? slerpV(U_R0, U_R1, e) : slerpV(U_L0, U_L1, e);
  const W = add(S, mul(u, ARM));
  const palm = right ? slerpV([0, -1, 0], [0, 0, -1], e) : slerpV([0, -1, 0], [0, 0, 1], e);
  return armTo(s, W, add(S, [0, 0, -0.4]), palm);
};
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(s === 'right' ? AR : AL), rot: [[[0, 1, 0], s === 'right' ? CAL.TOER : CAL.TOEL]],
  pole: r4(s === 'right' ? [AR[0] - 1, 0.45, AR[2]] : [AL[0] - 0.2, 0.45, 1]) });
const P = build(DUR, {
  pelvis: t => r4(bodyOf(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[Z, t => +(TH_F * eOf(t) * CAL.SPLIT).toFixed(3)]] },
  chest: { waist: [[Z, t => +(TH_F * eOf(t) * (1 - CAL.SPLIT)).toFixed(3)]] },
  hands: { left: handOf('left', armR('left')), right: handOf('right', armR('right')) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { tip: eOf });
export const probe = { eOf, bodyAt, shinTarget, TH_F, armR, ARM };
export default {
  id: 'h-triangle-stretch', name: '站姿三角式拉伸', nameEn: 'Standing Triangle Stretch',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'hamstrings', 'adductors'], side: 'both', pulseTrack: 'tip', pulseBase: 0.3 },
  camera: { dir: [0, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftWrist', 'rightWrist'], pad: 0.14, k: 1, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 5.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.3, 2.0, 5.0, 8.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handR|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
