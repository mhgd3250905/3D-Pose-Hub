// h-kneeling-band-crunch 跪姿弹力带卷腹 (Kneeling Band Crunch) · fitness-r14 Hark batch 16 (2026-12-06, sandbox draft, Hark).
// A long band is looped round a door anchor at the top of a closed door. Tall kneeling on the mat facing the door, knees hip-width,
// shins and insteps flat (toes back). Both hands hold the band ends beside the head (fists level with the temples, >= 2 cm off the
// head), elbows bent and pointing down in front of the chest. Start: hips stay over the knees (thighs ~8 deg back), trunk tall and
// leaning ~12 deg forward. Crunch: the spine curls (waist flexion 0 -> 108 deg) and the pelvis tips only 16 deg more, so the chest
// turns toward the thighs and the elbows travel down toward mid-thigh (no touch); the hips barely move back (thigh tilt 8 -> 12 deg,
// hip angle change ~20 deg - the movement is the crunch, not a sit-back). Then uncurl under control. Bilateral.
// Tempo per rep 4 s: still 0-0.25, curl 0.25-1.75, squeeze 1.75-2.25, uncurl 2.25-3.85, still 3.85-4.0; loop 8 s = 2 reps.
// Closed form, no in-page solver (h-tall-kneeling-hip-hinge method): knees are fixed world points, each thigh a rigid line from its
// knee tilted back by PH(u), pelvis pitched forward by TH(u) and placed so the hip joints sit one thigh length above the knees
// (_fb3h-body mirrors the engine body() maths); waist flexion CURL(u) about the posed waist; hands are fixed in the chest frame so
// they ride with the curl. Fists: v5 native grip on both hands (h-band-face-pull-lfx1 channel), band ends on the hand bones.
// Frame: front +X (door), up +Y, body left -Z (h-tall-kneeling-hip-hinge / quadriceps-A).
import { build, r4 } from '../lib/home-anim.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, ez, bodyX, restToWorld } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
// rep progress u: still 0-0.25, curl 0.25-1.75 (1.5 s), squeeze 1.75-2.25, uncurl 2.25-3.85 (1.6 s), still to 4.0
export const uOf = t => { const x = ((t % REP) + REP) % REP;
  return x < 0.25 ? 0 : x < 1.75 ? ez((x - 0.25) / 1.5) : x < 2.25 ? 1 : x < 3.85 ? 1 - ez((x - 2.25) / 1.6) : 0; };
// CAL: knee joint height / x, ankle (instep down) height, foot pitch (h-tall-kneeling-hip-hinge); thigh tilt PH0->PH1, pelvis pitch
// TH0->TH1, waist curl CURL (deg); fist wrist / finger / palm normal / elbow pole in rest (chest) coordinates for the RIGHT hand (x<0)
export const CAL = { KX: 0.05, KY: 0.0605, AY: 0.0425, FOOT: 161.8, PH0: 8, PH1: 12, TH0: 12, TH1: 28, CURL: 108,
  WR: [-0.166, 1.555, 0.022], FIN: [0, 1, -0.12], NOR: [1, 0, 0], POLE: [-0.25, 0.45, 0.25] };
export const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const hipsOf = th => ({ up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -th]] });
export function state(u) {
  const ph = CAL.PH0 + (CAL.PH1 - CAL.PH0) * u, th = CAL.TH0 + (CAL.TH1 - CAL.TH0) * u, curl = CAL.CURL * u, H = hipsOf(th);
  const d = [-Math.sin(ph * Math.PI / 180), Math.cos(ph * Math.PI / 180), 0];
  const hipL = add(kneeOf('left'), mul(d, TH));
  const P = sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis)));
  const waist = [[[0, 0, 1], -curl]];
  return { ph, th, curl, H, P, waist, X: bodyX(P, H, waist) };
}
const st = t => state(uOf(t));
const ankleOf = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
// right-hand values mirrored for the left (rest x flips sign)
const mx = (v, s) => [s === 'right' ? v[0] : -v[0], v[1], v[2]];
export const handRest = s => ({ wrist: mx(CAL.WR, s), finger: nrm(mx(CAL.FIN, s)), normal: nrm(mx(CAL.NOR, s)), poleUp: mx(CAL.POLE, s) });
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, ...handRest(s) });
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => +(-st(t).th).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +(-st(t).curl).toFixed(4)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90]], pole: r4(add(kneeOf(s), [0.5, -0.25, 0])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { crunch: uOf });

// door + anchor: closed door 0.80 m in front of the knees (face at x = DX), anchor strap over the top edge, loop point ANCHOR
export const DX = 0.82, ANCHOR = [DX - 0.035, 1.93, 0];
const GRIP = { dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };
// band channel through each fist (hand bone +Z axis), mirrored x for the left hand (h-band-face-pull-lfx1 ends)
export const END = { right: [GRIP.cx, GRIP.cy], left: [-GRIP.cx, GRIP.cy] };
export const ZIN = 0.034, ZOUT = -0.040;
const bandEnd = (s, z) => ({ bone: s + 'Hand', offset: [END[s][0], END[s][1], z] });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });
const panel = (at, size, base) => ({ type: 'wall', at, size, yaw: -90, base });
export default {
  id: 'h-kneeling-band-crunch', name: '跪姿弹力带卷腹', nameEn: 'Kneeling Band Crunch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'left', ...GRIP }, grip2: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs'], side: 'both', pulseTrack: 'crunch', pulseBase: 0.3 },
  camera: { dir: [0.42, 0.16, -1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm'],
    pad: 0.16, k: 1.0, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 2.0,
  props: [
    { type: 'mat', at: [-0.25, 0, 0], size: [1.40, 0.61, 0.006] },
    // closed door (face toward -X) in its frame, anchor strap over the top edge down the door face
    panel([DX, 0, 0], [0.86, 2.04, 0.04], '#b69a7d'),
    panel([DX + 0.006, 0, -0.462], [0.064, 2.09, 0.06], '#554f4a'),
    panel([DX + 0.006, 0, 0.462], [0.064, 2.09, 0.06], '#554f4a'),
    panel([DX + 0.006, 2.04, 0], [0.99, 0.05, 0.06], '#554f4a'),
    band([DX - 0.004, 2.045, 0], [DX - 0.004, ANCHOR[1] + 0.02, 0], 0.013, '#28252b'),
    band([DX - 0.004, ANCHOR[1] + 0.02, 0], ANCHOR, 0.013, '#28252b'),
    ...['right', 'left'].flatMap(s => [
      band(ANCHOR, bandEnd(s, ZIN), 0.008, '#bb4b36'),
      band(bandEnd(s, ZIN), bandEnd(s, ZOUT), 0.0125, '#a53c2c'),
    ]),
  ],
  keyFrames: [0.1, 1.0, 2.0, 3.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }], straight: [],
    allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
