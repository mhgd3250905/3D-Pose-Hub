// h-band-squat-to-row 弹力带深蹲接划船 (band squat to row, two hands) · fitness-r14 Hark r38 (2026-12-06, sandbox draft, Hark).
// A band is anchored in the hinge-side seam of a closed door at lower-chest height (1.15 m, as h-split-stance-single-arm-band-row).
// Facing the door, feet about shoulder-width, toes turned out a little, one band end in each fist, arms straight out in front toward
// the anchor (neutral grip, palms facing each other). 1) Squat until the thighs are about level, heels down, arms staying long and
// pointing at the anchor; 2) stand back up and, on the way up, row both elbows back beside the ribs (elbows close to the body,
// shoulder blades squeezed); 3) hold briefly at the top; 4) let the arms return slowly to straight in front, then the next rep.
// 2 reps in 10 s, 5.0 s per rep: 0.25 still, 1.2 down, 0.15 bottom, 1.1 up (row 1.7-2.7 inside it), 0.8 hold, 1.25 return, 0.25 still.
// Body and feet: h-db-squat-curl (fitness-r14 r28) unchanged: pelvis position / pitch ease between STAND and BOTTOM from the squat
// progress q, ankles fixed, feet turned out HD deg, knee poles along each foot; leg IK puts the knees.
// Arms, closed form, in the chest frame (= rest coordinates, chest = pelvis pitch, waist 0): the anchor is brought into the chest
// frame each instant (inverse pelvis pitch). Upper arm slerps from pointing at the anchor (tilted TW deg so the elbow reads ~176)
// to the row end (EXT deg back from straight down, ABD deg out), bulged out BUL mid-path; the forearm always points from the elbow
// at the anchor (band line along the forearm); palm normal = medial made perpendicular to the forearm (neutral grip).
// Hand frame / V5 fist channel as h-band-overhead-pull-apart (fitness-b8); band through the fist as h-side-plank-band-row.
// Frame: +Z front (door), +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, lerp, slerpV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { ANK: [0.14, 0.084, 0.05], HD: 20,
  STAND: { P: [0, 0.9535, 0.004], lean: 0 }, BOTTOM: { P: [0, 0.52, -0.175], lean: 34 },
  AY: 1.15, ZD: 1.16, TW: 4, EXT: 25, ABD: 12, BUL: 0.15, CX: -0.09564, CY: -0.02992 };
export const ANCHOR = [0, CAL.AY, CAL.ZD];
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const qOf = t => { t = loc(t); return t < 1.5 ? seg(t, 0.25, 1.45) : 1 - seg(t, 1.6, 2.7); };
export const rOf = t => { t = loc(t); return t < 3.0 ? seg(t, 1.7, 2.7) : 1 - seg(t, 3.5, 4.75); };
const D2R = Math.PI / 180;
const lean = t => CAL.STAND.lean + (CAL.BOTTOM.lean - CAL.STAND.lean) * qOf(t);
const pel = t => lerp(CAL.STAND.P, CAL.BOTTOM.P, qOf(t));
// world -> chest (inverse of the pelvis pitch about +X: chest up [0,1,0] -> world [0, cos, sin]); chest = REST.pelvis + R^-1 (w - pelvis)
const toChest = (w, L) => { const c = Math.cos(L * D2R), s = Math.sin(L * D2R); return [w[0], w[1] * c + w[2] * s, -w[1] * s + w[2] * c]; };
const anchorC = t => add(REST.pelvis, toChest(sub(ANCHOR, pel(t)), lean(t)));
const rotT = (v, ax, deg) => { const r = deg * D2R, k = nrm(ax); return add(add(mul(v, Math.cos(r)), mul(cross(k, v), Math.sin(r))), mul(k, dot(k, v) * (1 - Math.cos(r)))); };
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), r = rOf(t), S = REST.shoulder(s), A = anchorC(t), LAT = [g, 0, 0], med = [-g, 0, 0];
  const A0 = nrm(sub(A, S)), D0 = rotT(A0, nrm(cross(A0, LAT)), -g * CAL.TW);
  const d = nrm([0, -Math.cos(CAL.EXT * D2R), -Math.sin(CAL.EXT * D2R)]);
  const D1 = nrm(add(mul(d, Math.cos(CAL.ABD * D2R)), mul(LAT, Math.sin(CAL.ABD * D2R))));
  const a = nrm(add(slerpV(D0, D1, r), mul(LAT, CAL.BUL * Math.sin(Math.PI * r))));
  const E = add(S, mul(a, UA)), F = nrm(sub(A, E)), W = add(E, mul(F, FA));
  const n = nrm(sub(med, mul(F, dot(med, F))));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm([g * 0.3, -1, -0.4]), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const memo = new Map(); const at = (t, s) => { const k = s + (+t).toFixed(5); if (!memo.has(k)) memo.set(k, arm(t, s)); return memo.get(k); };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(at(t, s).W), finger: t => r4(at(t, s).finger), normal: t => r4(at(t, s).normal), poleUp: t => r4(at(t, s).pole) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
const P = build(DUR, {
  pelvis: t => r4(pel(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +lean(t).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: t => Math.max(qOf(t), rOf(t)) });
export const probe = { qOf, rOf, arm, pel, lean, anchorC };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export const ZIN = -0.0658, ZOUT = 0.018;
const bandEnd = (s, z) => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, z] });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });
const door = (at, size, b) => ({ type: 'wall', at, size, yaw: 180, base: b });
const DCX = ANCHOR[0] + 0.449, DCZ = CAL.ZD + 0.0305;
export default {
  id: 'h-band-squat-to-row', name: '弹力带深蹲接划船', nameEn: 'Band Squat to Row',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'lats', 'upper-back'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.8, 0.15, 0.58], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    // closed door (face toward -Z), band strap out of the hinge-side seam at lower-chest height, one end to each fist
    door([DCX, 0, DCZ], [0.86, 2.04, 0.055], '#b69a7d'),
    door([DCX - 0.483, 0, DCZ - 0.016], [0.064, 2.09, 0.075], '#554f4a'),
    door([DCX + 0.483, 0, DCZ - 0.016], [0.064, 2.09, 0.075], '#554f4a'),
    door([DCX, 2.043, DCZ - 0.016], [1.03, 0.047, 0.075], '#554f4a'),
    door([DCX + 0.352, 0.955, DCZ - 0.022], [0.04, 0.058, 0.021], '#504944'),
    band([ANCHOR[0] + 0.001, CAL.AY, CAL.ZD + 0.041], ANCHOR, 0.013, '#28252b'),
    band(ANCHOR, bandEnd('right', ZIN), 0.008, '#bb4b36'),
    band(bandEnd('right', ZIN), bandEnd('right', ZOUT), 0.008, '#bb4b36'),
    band(ANCHOR, bandEnd('left', ZIN), 0.008, '#bb4b36'),
    band(bandEnd('left', ZIN), bandEnd('left', ZOUT), 0.008, '#bb4b36'),
  ],
  keyFrames: [0.1, 1.5, 3.0, 4.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
