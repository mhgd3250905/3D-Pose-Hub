// h-table-hands-behind-squat-lean 背手扶桌下蹲前倾 (hands behind on a table edge, squat down and lean forward) · fitness-yao (Hark,
// 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云上迪斯科 (BV1Fhay6kENR, candidates-yao-w1 #5) done as its bent-knee
// variant 云上逮捕 (BV1HxHd6JE4T). Replaces the stopped h-chair-hands-behind-fold: with straight legs the model's arms (0.484 m) cannot
// reach a table top behind it, so the knees bend to bring the shoulders down.
// Stand with your back to a table, reach both arms straight back and put the palms flat on the table edge behind you, fingers
// pointing back and a little out, feet about a foot in front of the table edge. Start = knees a little bent, upper body upright,
// chest open. Bend the knees to lower your hips while the upper body leans forward; the palms stay on the table, so the arms rise
// behind you and the fronts of the shoulders and the chest open; pause, then push through the feet back up. 2 reps / 8 s.
// Head +Y, front faces +Z (away from the table), body left = +X. Closed form, no solver: per frame the pelvis pitch A and the waist
// flexion W are driven by the phase q (per 4 s: still 0-0.4, down 0.4-2.0, hold 2.0-2.8, up 2.8-3.8, still 3.8-4.0), the pelvis depth keeps the seat GAP in front of the wrist line, and the pelvis height is
// bisected so that each shoulder sits exactly one straight-arm reach (elbow ELB) from its fixed wrist. Feet flat (floor mode); the
// knees bend through two-bone IK.
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
import { bodyX, bisect, sub, len, nrm, REST, UA, FA } from './_fb4a-body.mjs';

const DUR = 8, REP = 4;
export const CAL = { DESK: 0.76, WY: 0.792, HX: 0.21, ZW: -0.16, EDGE: -0.13, GAP: 0.05, FX: 0.13, FZ: 0.22, HEAD: 8, ELB: 172,
  A0: -3, A1: 26, W0: 0, W1: 12 };
const reachOf = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
const ARM = reachOf(UA, FA, CAL.ELB);
// q: 0 = top (knees a little bent, upright), 1 = low (knees deep, upper body leaning forward)
export const Q = keys([[0, 0], [0.4, 0], [2.0, 1], [2.8, 1], [3.8, 0]], REP);
const qOf = t => Q(((t % DUR) + DUR) % DUR % REP);
const WR = s => [sg(s) * CAL.HX, CAL.WY, CAL.ZW];
const SEAT = [0, REST.pelvis[1] - 0.06, REST.pelvis[2] - 0.14];      // back of the seat (rest frame), kept GAP in front of the wrists
const hipsOf = a => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], a]] });
export function poseAt(q) {
  const a = CAL.A0 + (CAL.A1 - CAL.A0) * q, w = CAL.W0 + (CAL.W1 - CAL.W0) * q, waist = [[[1, 0, 0], w]];
  const B = (py, pz) => bodyX([0, py, pz], hipsOf(a), waist);
  const pzOf = py => CAL.ZW + CAL.GAP - B(py, 0).low(SEAT)[2];
  const py = bisect(y => len(sub(B(y, pzOf(y)).shoulder('left'), WR('left'))) - ARM, 0.3, 1.2);
  return { P: [0, py, pzOf(py)], a, w };
}
const cache = new Map();
const pose = t => { const q = +qOf(t).toFixed(6); if (!cache.has(q)) cache.set(q, poseAt(q)); return cache.get(q); };
const hand = s => ({ mode: 'free', frame: 'world', wrist: WR(s), finger: nrm([sg(s) * 0.35, 0, -1]), normal: [0, -1, 0],
  pole: [sg(s) * 0.7, 0.9, CAL.ZW], relax: 0 });
const foot = s => ({ mode: 'floor', at: [sg(s) * CAL.FX, CAL.FZ], heading: sg(s) * CAL.HEAD, pitch: 0, poleLow: [sg(s) * 0.25, 0.5, 1] });
export const desk = { type: 'chair', at: [0, 0, CAL.EDGE - 0.26], yaw: 0, height: CAL.DESK, width: 0.90, depth: 0.52, back: 0,
  colour: '#5a4f46', padColour: '#858075' };
const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +pose(t).a.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +pose(t).w.toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat: qOf });
export const probe = { poseAt, ARM, WR, Q };
export default {
  id: 'h-table-hands-behind-squat-lean', name: '背手扶桌下蹲前倾', nameEn: 'Hands-Behind Table Squat and Lean',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'deltoids', 'quadriceps'], side: 'both', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: { dir: [1, 0.25, 0.35], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 520, cy: 520 },
  stillAt: 0.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [desk],
  keyFrames: [0.2, 1.2, 2.4, 3.4],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 165 }, { j: 'elbow.left', min: 165 }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
