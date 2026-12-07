// h-lateral-lunge-reach-rotation 侧弓步撑地转体举臂 (lateral lunge, hand to the floor, rotate and reach up) · fitness-yao (Hark,
// 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云上蜘蛛 (BV17tY26jE4f) / 云上蜘蛛侠 (BV1GbYh68EJL), candidates-yao-w1 #2.
// Feet wide apart (about 2.5 shoulder widths), toes forward and slightly out, arms hanging. Shift the weight sideways into a deep
// lateral lunge on one side (that knee bends over its toes, the other leg stays straight with the whole sole, heel and inner arch
// on the floor), lean the chest forward and put the same-side hand on the floor inside that foot; then turn the chest open and
// raise the other arm straight up toward the ceiling (both arms in one line), hold, turn back, lift the hand and push back to the
// middle; then the other side. Rep 1 = right side (toward -X), rep 2 = left side.
// Per 5 s side: 0.3 stand, 1.5 down, hand put down 1.55-1.85, turn open to 2.5, hold 2.5-3.7, turn back 3.7-4.6 with the hand
// lifted 3.9-4.2, push back up 4.1-4.9 (r4, 2026-12-07). Head +Y, front faces +Z, body left = +X. Closed form, no solver: per frame the pelvis height is bisected so the
// straight leg is exactly KNEE short of straight (both legs at the wide stand); hips pitch forward HP, waist twists about the
// pitched spine axis and flexes forward; the lunge-side hand blends from hanging to a floor plant, the other arm is a world-frame
// straight arm from its shoulder that swings from hanging to the line through both shoulders.
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
import { bodyX, bisect, sub, add, mul, len, nrm, cross, slerpV, UA, FA, TH, SH } from './_fb4a-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { FX: 0.52, HEAD: 12, KNEE: 174, PX: 0.25, PZ: 0.11, HP: 55, WF: 30, TW0: 60, TW: 72, ELB: 163,
  HAND: [0.34, 0.485], FING: 10 };
const reachOf = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
const LEG = reachOf(TH, SH, CAL.KNEE), ARM = reachOf(UA, FA, CAL.ELB);
const U = keys([[0, 0], [0.3, 0], [1.8, 1], [4.1, 1], [4.9, 0]], REP);
const Wk = keys([[0, 1], [1.55, 1], [1.85, 0], [3.9, 0], [4.2, 1]], REP);
const Rk = keys([[0, 0], [1.1, 0], [2.5, 1], [3.7, 1], [4.6, 0]], REP);
const loc = t => ((t % DUR) + DUR) % DUR;
const sideOf = t => (loc(t) < REP ? 'right' : 'left');
const ph = t => loc(t) % REP;
// lunge state for a side (D = sg(side): right lunge goes toward -X)
export function bodyAt(side, u, r) {
  const D = sg(side), hp = CAL.HP * u, wf = CAL.WF * u, tw = -D * (CAL.TW0 * u + (CAL.TW - CAL.TW0) * r);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hp]] };
  const ax = [0, Math.cos(hp * Math.PI / 180), Math.sin(hp * Math.PI / 180)];
  const waist = [[ax, tw], [[1, 0, 0], wf]];
  const px = D * CAL.PX * u, pz = 0.01 - CAL.PZ * u, other = side === 'right' ? 'left' : 'right';
  const B = y => bodyX([px, y, pz], hips, waist);
  const ank = s => [sg(s) * CAL.FX, 0.085, 0];
  const py = bisect(y => len(sub(B(y).hip(other), ank(other))) - LEG, 0.2, 1.1);
  return { P: [px, py, pz], hips, ax, hp, wf, tw, b: B(py) };
}
const cache = new Map();
const stateAt = t => { const k = +loc(t).toFixed(5); if (!cache.has(k)) { const s = sideOf(t), p = ph(t);
  cache.set(k, { side: s, u: U(p), r: Rk(p), w: Wk(p), ...bodyAt(s, U(p), Rk(p)) }); } return cache.get(k); };
// hanging arm: straight down, a little out to the side and forward (world frame)
const HANG = (s, S) => nrm([sg(s) * 0.2, -1, 0.12]);
// free arm of `s`: straight arm from its shoulder, hanging, or (when the other side lunges) swung to the line through both shoulders
// lunge-side free arm (r4, 2026-12-07): at the low lunge the shoulder is only ~0.47 m above the floor, so the hanging arm would put
// the wrist on the floor and the fingers straight into it. The arm instead swings from hanging toward forward-down: per frame the
// blend k toward FWD is bisected so the free wrist stays at least WMIN above the floor (k = 0 while the hanging wrist is higher).
const WMIN = 0.22, FWD = s => nrm([sg(s) * 0.05, 0, 1]);
const lowK = (s, S) => { const sh = S.b.shoulder(s), y = k => sh[1] + ARM * slerpV(HANG(s, S), FWD(s), k)[1] - WMIN;
  if (y(0) >= 0) return 0; if (y(1) < 0) return 1; return bisect(y, 0, 1, 40); };
const freeDir = (s, S) => { const sh = S.b.shoulder(s); if (S.side === s) return slerpV(HANG(s, S), FWD(s), lowK(s, S));
  const line = nrm(sub(sh, S.b.shoulder(S.side))); return slerpV(HANG(s, S), line, S.r); };
// lift/plant path of the lunge-side hand: the engine adds ARC * sin(pi * smooth(w)) along ARCDIR (straight up), so the short
// put-down / lift between the free wrist (>= WMIN above the floor, palm turning down) and the floor plant stays off the floor
const ARC = 0.08, ARCDIR = [0, 1, 0];
const front = S => nrm(S.b.dirUp([0, 0, 1]));
const freeHand = s => ({ mode: 'free', frame: 'world', relax: 0,
  wrist: t => { const S = stateAt(t); return r4(add(S.b.shoulder(s), mul(freeDir(s, S), ARM))); },
  finger: t => r4(freeDir(s, stateAt(t))),
  normal: t => { const S = stateAt(t), d = freeDir(s, S); const n0 = [-sg(s), 0, 0];
    const n1 = front(S); const n = S.side === s ? slerpV(n0, [0, -1, 0], Math.min(1, 1.5 * lowK(s, S))) : slerpV(n0, n1, S.r); return r4(nrm(sub(n, mul(d, n[0] * d[0] + n[1] * d[1] + n[2] * d[2])))); },
  pole: t => { const S = stateAt(t), sh = S.b.shoulder(s); return r4(add(sh, add(mul(front(S), -0.3), [sg(s) * 0.15, 0, 0]))); } });
const hand = s => ({
  plant: { mode: 'floor', at: [sg(s) * CAL.HAND[0], CAL.HAND[1]], finger: [sg(s) * Math.sin(CAL.FING * Math.PI / 180), Math.cos(CAL.FING * Math.PI / 180)],
    pole: [sg(s) * 0.45, 0.6, 0.1] },
  free: freeHand(s),
  w: t => { const S = stateAt(t); return S.side === s ? +S.w.toFixed(5) : 1; },
  arc: ARC, arcDir: r4(ARCDIR),
});
const foot = s => ({ mode: 'floor', at: [sg(s) * CAL.FX, 0], heading: sg(s) * CAL.HEAD, pitch: 0, poleLow: [sg(s) * 0.35, 0.5, 1] });
const P = build(DUR, {
  pelvis: t => r4(stateAt(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +stateAt(t).hp.toFixed(3)]] },
  chest: { waist: [[t => r4(stateAt(t).ax), t => +stateAt(t).tw.toFixed(3)], [[1, 0, 0], t => +stateAt(t).wf.toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lunge: t => stateAt(t).u, turn: t => stateAt(t).r });
export const probe = { bodyAt, stateAt, LEG, ARM, freeHand, hand, ARC, ARCDIR, lowK, freeDir };
export default {
  id: 'h-lateral-lunge-reach-rotation', name: '侧弓步撑地转体举臂', nameEn: 'Lateral Lunge with Reach and Rotation',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors', 'glute-max', 'quadriceps', 'obliques'], side: 'both', pulseTrack: 'lunge', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 800, cx: 512, cy: 520 },
  stillAt: 0.15,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.15, 1.8, 3.0, 8.0],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
