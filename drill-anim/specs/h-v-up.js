// h-v-up 折刀起 (V-up / jackknife, bodyweight) · fitness-b3 (Hark, 2026-12-04, branch qua/fitness-b3-hark).
// Lying on the back on the mat, legs long and together, arms long overhead on the mat. Lift the straight legs and the trunk with the
// arms at the same time, arms sweeping over the face, so the body folds into a V balanced on the buttocks and the fingertips meet the
// lower shins just above the ankles; then lower everything back down slowly and lay it on the mat. Tempo 1-0-2: up 1 s, no hold,
// down 2 s, 0.5 s lying; 2 reps in 8 s. Unlike t-vsit (static V hold) the body travels the whole range every rep.
// Built in closed form, no in-page solver: the pelvis rolls back about a contact point under the buttocks (elevation PEL), the trunk
// flexes on top of it at the waist (WST, world-axis rotation about the posed waist), the straight legs (knee 178 deg) are free world
// feet at elevation LEG from the floor, and both arms are free world hands driven from the posed shoulders (drill-anim/specs/
// _fb3h-body.mjs mirrors the engine body() maths): from overhead on the mat (palms up) the arm direction sweeps over the face toward
// a target on each lower shin (fingertip = the V5 middle fingertip 0.16 m ahead of the wrist, CLR above the shin surface), palms
// turning to face the shins. LEG at the top is solved here so the fingertips land on that target with the elbows ~165 deg.
// Frame (supine, drill-anim/lib/neck-relief-floor-r1.mjs supineBody): head -X, face up +Y, body left -Z, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, len, lerp, ez, bisect, bodyX, reach, rotV } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
// per-rep progress u: lying 0-0.5, up 0.5-1.5 (1 s), down 1.5-3.5 (2 s), lying 3.5-4.0
const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.5 ? 0 : x < 1.5 ? ez(x - 0.5) : x < 3.5 ? 1 - ez((x - 1.5) / 2) : 0; };
// top pose: pelvis rolled back 26 deg, trunk 30 deg more at the waist (trunk ~56 deg off the mat)
export const TOP = { PEL: 30, WST: 34 };
const P0 = [0, 0.111, 0], PIV = [0.05, 0.0, 0];                       // lying pelvis (supineBody) and the roll contact under the buttocks
export const CAL = { LEG0: -1.8, PF: 25, ARM0: 8.1, WFLEX: 5, PSI0: 8, CLR: 0.014, FRAC: 0.92, RSHIN: 0.040, LARM: 0.482, HL: 0.16 };
const LEGR = reach(TH, SH, 178);
// lift: the roll about PIV alone left the lowest V5 trunk skin LIFTT[i] mm above the mat at u (sandbox v1, P0 y 0.122); with P0
// lowered 11 mm the pelvis is raised back by (LIFTT - 1 mm) so the buttocks / back touch the mat through the whole rep
const LIFTU = [0, 0.1, 0.2, 0.35, 0.5, 0.6, 0.73, 0.85, 0.95, 1], LIFTT = [12.1, 11.6, 9.4, 7.2, 3.0, 1.9, 0.9, 0.2, -0.1, -0.1];
const liftOf = u => { let i = 0; while (i < LIFTU.length - 2 && u > LIFTU[i + 1]) i++; const s = (u - LIFTU[i]) / (LIFTU[i + 1] - LIFTU[i]);
  return (12.1 - 1.0 - (LIFTT[i] + (LIFTT[i + 1] - LIFTT[i]) * s - 1.0)) / 1000; };
const hipsOf = pel => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -pel]] });
const waistOf = w => [[[0, 0, 1], -w]];
function state(u, legTop) {
  const pel = TOP.PEL * u, w = TOP.WST * u;
  const lift = liftOf(u);
  const P = add(add(PIV, rotV(sub(P0, PIV), [0, 0, 1], -pel)), [0, lift, 0]);
  const X = bodyX(P, hipsOf(pel), waistOf(w));
  const leg = lerp(CAL.LEG0, legTop, Math.min(1, u * 1.08));       // legs lead the trunk a touch
  return { pel, w, P, X, leg };
}
const legDir = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), 0];
const ankleOf = (S, s) => add(S.X.hip(s), mul(legDir(S.leg), LEGR));
// fingertip target on the lower shin (trunk-facing side): FRAC of the hip->ankle line, CLR + shin radius off its axis toward the trunk
const targetOf = (S, s) => { const H = S.X.hip(s), a = S.leg * Math.PI / 180, n = [-Math.sin(a), Math.cos(a), 0];
  return add(add(H, mul(legDir(S.leg), LEGR * CAL.FRAC)), mul(n, CAL.RSHIN + CAL.CLR)); };
// top: leg elevation at which shoulder -> target = arm + hand
export const LEGTOP = bisect(L => { const S = state(1, L); return len(sub(targetOf(S, 'left'), S.X.shoulder('left'))) - (CAL.LARM + CAL.HL); }, 20, 85);
const st = t => state(uOf(t), LEGTOP);
// arm: angle beta of the arm direction in the sagittal (XY) plane, from +X counter-clockwise; overhead start rides with the trunk
function arm(t, s) {
  const u = uOf(t), S = state(u, LEGTOP), Sh = S.X.shoulder(s);
  const b0 = 180 + CAL.ARM0 - (S.pel + S.w);
  const T = targetOf(S, s), dT = sub(T, Sh);
  let bT = Math.atan2(dT[1], dT[0]) * 180 / Math.PI;                      // in (-90, 90) toward the feet
  const g = Math.sin(Math.PI / 2 * u);                                   // arms lead slightly
  const beta = lerp(b0, bT, g), br = beta * Math.PI / 180;
  // lateral: start PSI0 out, top = the target's lateral direction
  const zT = dT[2] / len(dT), z0 = sg(s) * -1 * Math.sin(CAL.PSI0 * Math.PI / 180);   // body left = -Z
  const z = lerp(z0, zT, g), c = Math.sqrt(1 - z * z);
  const d = [c * Math.cos(br), c * Math.sin(br), z];
  const L = lerp(CAL.LARM, len(dT) - CAL.HL, g);
  const W = add(Sh, mul(d, Math.min(L, UA + FA - 0.0002)));
  const nrmP = nrm([Math.sin(br), -Math.cos(br), 0]);                    // palm: up when overhead, toward the shins at the top
  const pole = add(add(Sh, mul(d, UA)), add(mul(nrmP, -0.3), [0, 0, -sg(s) * 0.12]));
  // lying: the hand bends back WFLEX deg at the wrist (palm up, fingers toward the mat) so its back rests on the mat
  const fl = (1 - g) * CAL.WFLEX * Math.PI / 180, fin = nrm([c * Math.cos(br + fl), c * Math.sin(br + fl), z]);
  return { W, finger: fin, normal: nrm([Math.sin(br + fl), -Math.cos(br + fl), 0]), pole };
}
function foot(t, s) {
  const S = st(t), A = ankleOf(S, s), a = S.leg * Math.PI / 180, n = [-Math.sin(a), Math.cos(a), 0];
  const K = add(S.X.hip(s), mul(legDir(S.leg), TH));
  return { A, pole: add(K, mul(n, 0.5)), rot: [[[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], S.leg - CAL.PF]] };
}
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], t => +(-st(t).pel).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +(-st(t).w).toFixed(4)]] },
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', relax: 0,
    wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), pole: t => r4(arm(t, s).pole) }])),
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: t => r4(foot(t, s).A),
    rot: [[[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], t => +(st(t).leg - CAL.PF).toFixed(4)]], pole: t => r4(foot(t, s).pole) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { up: uOf });
export default {
  id: 'h-v-up', name: '折刀起', nameEn: 'V-Up',
  sourceBatch: 'fitness-b3',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(-6 + 20 * uOf(t)).toFixed(2), 0, 0]) },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.05, 0.18, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1.0, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 1.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0.15, 0, 0] }],
  keyFrames: [0.2, 1.0, 1.5, 2.5],
  qa: { pins: [], straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: ['thighL|thighR', 'shinL|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
