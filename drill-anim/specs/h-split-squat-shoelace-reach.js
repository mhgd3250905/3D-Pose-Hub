// h-split-squat-shoelace-reach 分腿蹲俯身够鞋带 (split squat with a forward fold to the front shoelaces) · fitness-yao (Hark,
// 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」系鞋带蹲 (BV1iZYK6YEyb「2.臀腿平衡」, candidates-yao-w1 #9).
// Split stance, right foot in front flat, left foot back on the ball of the foot (heel up), arms hanging. Bend both knees until
// the back knee hovers just above the floor while the chest folds forward and down beside the inside of the front thigh, and both
// hands reach the laces of the front shoe (as if tying it); hold briefly, then rise back to the split stance. One side for the whole
// set, then the other (the animation shows the right foot in front, 2 reps / 10 s).
// Per 5 s rep: 0.3 stand, 1.7 down, 0.8 hold at the laces, 1.8 up, 0.4 stand. Head +Y, front faces +Z, body left = +X.
// Closed form, no solver: pelvis, hips pitch and the waist (forward flexion + a small side bend toward the back-leg side, so the
// chest passes inside the front thigh) are eased by the depth d; feet are planted (floor mode; the back foot pitched on its ball);
// both arms are world-frame straight-ish arms that move from hanging under the shoulders to the shoelace targets.
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
import { bodyX, add, sub, mul, nrm, lerp, ez, UA, FA } from './_fb4a-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { FF: [-0.16, 0.40], FB: [0.10, -0.42], BP: 46, TOP: [0.0, 0.833, -0.02], BOT: [0.03, 0.495, -0.04],
  HP0: 4, HP: 50, WF: 55, LAT: -15, LACE: { right: [-0.21, 0.16, 0.47], left: [-0.10, 0.16, 0.49] } };
const reachOf = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
const ARMH = reachOf(UA, FA, 172);
export const D = keys([[0, 0], [0.3, 0], [2.0, 1], [2.8, 1], [4.6, 0]], REP);
const loc = t => ((t % DUR) + DUR) % DUR;
const dOf = t => D(loc(t) % REP);
export function bodyAt(d) {
  const hp = CAL.HP0 + (CAL.HP - CAL.HP0) * d, wf = CAL.WF * d, lat = CAL.LAT * d;
  const P = lerp(CAL.TOP, CAL.BOT, d);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hp]] };
  const waist = [[[1, 0, 0], wf], [[0, 0, 1], lat]];
  return { P, hp, wf, lat, b: bodyX(P, hips, waist) };
}
const cache = new Map();
const st = t => { const k = +loc(t).toFixed(5); if (!cache.has(k)) cache.set(k, { d: dOf(t), ...bodyAt(dOf(t)) }); return cache.get(k); };
const HANG = s => nrm([sg(s) * 0.06, -1, 0.05]);
// arm path: the wrist eases from hanging (one arm length under the shoulder) to the lace target; the target blend starts late so the
// hands do not cut through the front thigh on the way down
const wristOf = (s, S) => { const sh = S.b.shoulder(s), hang = add(sh, mul(HANG(s), ARMH));
  const w = lerp(hang, CAL.LACE[s], ez((S.d - 0.25) / 0.75)), v = sub(w, sh), L = Math.hypot(...v), M = 0.985 * ARMH;
  return L > M ? add(sh, mul(v, M / L)) : w; }; // kept within arm reach (no wrist clamp warnings)
const hand = s => ({ mode: 'free', frame: 'world', relax: 0,
  wrist: t => r4(wristOf(s, st(t))),
  finger: t => { const S = st(t); return r4(nrm(sub(wristOf(s, S), S.b.shoulder(s)))); },
  normal: t => { const S = st(t); return r4(nrm(lerp([-sg(s), 0, 0], [-sg(s) * 0.6, 0, -0.8], S.d))); },
  pole: t => { const S = st(t), sh = S.b.shoulder(s); return r4(add(sh, [sg(s) * 0.35, 0.1, -0.25 + 0.1 * S.d])); } });
const P = build(DUR, {
  pelvis: t => r4(st(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +st(t).hp.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +st(t).wf.toFixed(3)], [[0, 0, 1], t => +st(t).lat.toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    right: { mode: 'floor', at: CAL.FF, heading: -4, pitch: 0, poleLow: [-0.15, 0.5, 1] },
    left: { mode: 'floor', at: CAL.FB, heading: 3, pitch: CAL.BP, poleLow: [0.12, 0.5, 1] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { down: dOf });
export const probe = { bodyAt, st, ARMH };
export default {
  id: 'h-split-squat-shoelace-reach', name: '分腿蹲俯身够鞋带', nameEn: 'Split Squat with Shoelace Reach',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'quadriceps', 'hamstrings'], side: 'right', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [-1, 0.25, 0.45], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 800, cx: 512, cy: 520 },
  stillAt: 0.15,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.15, 1.2, 2.4, 3.7],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
