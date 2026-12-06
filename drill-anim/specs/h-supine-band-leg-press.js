// h-supine-band-leg-press 仰卧弹力带蹬腿 (supine band leg press) · fitness-r14 batch 11 (qua, 2026-12-06, branch qua/fitness-r14).
// Lying on the back on a mat, a long resistance band looped round the ball of the working (right) foot, one end in each fist; the
// fists are held in front of the chest with the upper arms and elbows resting on the mat (the hands do not move). The other (left)
// knee is bent, its foot flat on the mat. The working leg starts with hip and knee at about 90 deg (shin level, tabletop); it presses
// out on a diagonal to about 45 deg above the floor until the knee is straight (>= 172 deg), then comes back slowly to 90/90. One side
// shown (right); the app mirrors. 2 reps x 4.0 s = 8 s: 0.3 still, 1.3 press, 0.3 straight, 1.6 return, 0.5 still.
// Body: the knees-bent supine set-up of h-db-tate-press (head -X, face +Y, body left -Z, floor foot), no solver. Working leg = 'free'
// foot in the hips frame (_home-armfix-r1 leg(): hip flexion FLEX, knee flexion KNEE, foot turned with the shin plus PLANTAR), knee pole
// on the kneecap side. Arms closed form in the chest frame (rest coords: +Z = up from the floor, +Y = toward the head, +X = body left):
// upper arm a down along the body and onto the mat, forearm F up toward the ceiling and in toward the chest; fists = the v5.grip /
// grip2 fist channel of h-band-bent-over-row (no dumbbell). Band (h-band-row / h-band-leg-out way): one `band` strand from each fist to
// its side of the ball of the right foot and one across the sole; the fists sit wider on the working-leg side so the strands pass
// beside, not through, the shin and thigh.
// Batch 17 fix (2026-12-06, render-1 review: near-side fingers open, band end on the finger edge): hands only. Tighter V5 grip channel
// (r 9 mm round the 8 mm band, wrap from xs -0.065 with a 6 mm ramp so the fingers fold at the knuckles, channel centre cy -0.024 up
// against the palm, thumb wrap -0.055 / lift 0.014), same on both fists; each fist strand is split as h-band-biceps-curl-lfx2 --exit
// -0.058: fist centre -> along the channel to its little-finger end (z -0.058) -> ball of the foot, so the band leaves the fist at the
// little finger instead of between the fingers. Wrists, elbows, arms, legs, elbowTwist and timeline unchanged.
import { build, REST, UA, FA, sg, r4, leg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, ez } from './_fb3h-body.mjs';

const DUR = 8, REP = 4, D2R = Math.PI / 180;
export const CAL = { F0: 90, K0: 90, F1: 50, K1: 5, PLANTAR0: 0, PLANTAR1: 0,
  // arms (left-side coords, mirrored per side; rest frame)
  A: { right: [0.30, -0.93, -0.33], left: [0.30, -0.93, -0.33] }, F: { right: [0.0, -0.02, 1], left: [-0.45, -0.02, 1] },
  CX: -0.09564, CY: -0.024, GR: 0.009, GXS: -0.065, GRAMP: 0.006, GTX: -0.055, GTL: 0.014, ETW: { left: 101, right: 85 }, SOLE: [0.066, -0.045, 0.10] };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// p = 0 at 90/90, 1 leg straight on the diagonal
export const pOf = t => { t = loc(t); return t < 1.75 ? seg(t, 0.3, 1.6) : 1 - seg(t, 1.9, 3.5); };
const FLEX = t => CAL.F0 + (CAL.F1 - CAL.F0) * pOf(t), KNEE = t => CAL.K0 + (CAL.K1 - CAL.K0) * pOf(t);
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(s) {
  const g = sg(s), mir = v => nrm([g * v[0], v[1], v[2]]);
  const a = mir(CAL.A[s]), F = mir(CAL.F[s]);
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const n0 = [-g, 0, 0], n = nrm(sub(n0, mul(F, dot(n0, F))));            // palms facing in (neutral grip)
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const d = sub(a, F), SW = nrm(sub(W, S)), perp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(perp) > 1e-6 ? nrm(perp) : nrm([g, -0.3, 0]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  return { S, E, W, F, n, a, elbow, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => { const A = arm(s); return { mode: 'free', frame: 'chest', relax: 0, wrist: r4(A.W), finger: r4(A.finger), normal: r4(A.normal), poleUp: r4(A.pole),
  ...(CAL.ETW ? { elbowTwist: -sg(s) * CAL.ETW[s] } : {}) }; };
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -3]] };
const LEG = t => leg('right', FLEX(t), KNEE(t));
const PL = t => CAL.PLANTAR0 + (CAL.PLANTAR1 - CAL.PLANTAR0) * pOf(t);
const kneeDir = t => { const f = FLEX(t) * D2R; return [0, Math.sin(f), Math.cos(f)]; };   // kneecap side (rest coords)
const P = build(DUR, {
  pelvis: [0.0, 0.112, 0],
  hips,
  chest: { waist: [[[0, 0, 1], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.54, -0.11], heading: 90, pitch: 0, poleLow: [0.09, 0.65, 0.8] },
    right: { mode: 'free', frame: 'hips', ankle: t => LEG(t).ankle, rot: [[[1, 0, 0], t => +(-(FLEX(t) - KNEE(t)) + PL(t)).toFixed(3)]],
      poleLow: t => { const K = LEG(t).knee, d = kneeDir(t); return r4([K[0] - 0.05, K[1] + 0.5 * d[1], K[2] + 0.5 * d[2]]); } },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { press: pOf });
export const probe = { pOf, arm, LEG, FLEX, KNEE };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: CAL.GR, xs: CAL.GXS, ramp: CAL.GRAMP, thumbXs: CAL.GTX, thumbLift: CAL.GTL, dumbbell: false };
const FIST = (s, z = 0) => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, z] });
const EXIT = -0.058;   // band leaves the fist along the grip channel at its little-finger end (h-band-biceps-curl-lfx2 --exit -0.058)
const SOLE = k => ({ bone: 'rightFoot', offset: [k * CAL.SOLE[0], CAL.SOLE[1], CAL.SOLE[2]] });
const BAND = { r: 0.008, sag: 0, colour: '#b5523f', required: true };
export default {
  id: 'h-supine-band-leg-press', name: '仰卧弹力带蹬腿', nameEn: 'Supine Band Leg Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quads', 'glutes'], side: 'right', pulseTrack: 'press', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.55, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.75, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 530 },
  stillAt: 1.75,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.1, 0, 0], size: [1.85, 0.84, 0.006] },
    { type: 'band', from: FIST('left'), to: FIST('left', EXIT), ...BAND }, { type: 'band', from: FIST('left', EXIT), to: SOLE(1), ...BAND },
    { type: 'band', from: FIST('right'), to: FIST('right', EXIT), ...BAND }, { type: 'band', from: FIST('right', EXIT), to: SOLE(-1), ...BAND },
    { type: 'band', from: SOLE(1), to: SOLE(-1), ...BAND }],
  keyFrames: [0.2, 1.0, 1.75, 2.8],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172, when: 'params.press>0.999' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
