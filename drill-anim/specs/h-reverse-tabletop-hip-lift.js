// h-reverse-tabletop-hip-lift 反向桌面抬髋 (reverse tabletop hip lift) · fitness-b12 (Hark, 2026-12-04, branch qua/fitness-b12-hark).
// Sit on the mat, hands on the mat behind the hips (fingers toward the feet), knees bent, feet flat. Press through hands and feet to
// lift the hips until shoulders, hips and knees make one line (tabletop), arms straight, pause, lower back to sitting. Hands and feet
// stay put; head and neck follow the trunk.
// 8.5 s loop (255 frames) = 2 reps of 4.25 s: sit 0-0.525, up 0.525-1.725, hold 1.725-2.525, down 2.525-3.725, sit 3.725-4.25;
// t = 0 = 8.5 s. Seam fix (2026-12-04): the 8 s / 240-frame version (sit 0.4 s each side) read decoded seam f239 -> f0 = 0.2512 on the
// render machine (gate 0.25) although f239 = f0; each sit now gets 0.125 s more (move timing unchanged), so 1.05 s of exact neutral
// straddles the loop point (f240..f254 and f0..f15 are the same pose, 31 frames). (8.5 s: whole frames at 30 fps and at the 12 fps preview, as b10 towel side bend.)
// Closed form, no solver. Top pose by construction: trunk level (hips up = -Z, chest up = +Y), straight arms (elbow ARM deg)
// vertical under the shoulders, hands at the floor (wrist WY), shins vertical under the knees, feet flat (free world ankles).
// Hands and ankles are then fixed world points. For a lift d the pelvis travels on a line from the sitting point (P0) to the top
// point and the trunk tilt (0 = upright, 90 = level) is solved so the shoulder-to-wrist distance stays the straight-arm reach.
// Round 2: round 1 left the palms 25 mm above the mat and the seat 28 mm above it at the bottom: wrist height WY 0.052 -> 0.028,
// sitting pelvis 0.140 -> 0.113.
// Hand frame: palm down on the mat, fingers toward the feet (finger / normal built from the bind palm frame, as b11 armOf).
import { build } from './_home-armfix-r1.mjs';
import { win, bisect, reach } from './_fb3h-body.mjs';
import { REST, TH, SH, UA, FA, sg, r4, add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, D2R } from './_fb12h.mjs';

const DUR = 8.5, REP = 4.25;
export const CAL = { ARM: 176, WY: 0.028, ANK_Y: 0.084, FX: 0.10, P0: [0, 0.113, 0.0], HX: 0.0 };
export const dOf = t => { const x = ((t % REP) + REP) % REP; return x < 2.125 ? win(x, 0.525, 1.725) : 1 - win(x, 2.525, 3.725); };
const L = reach(UA, FA, CAL.ARM);
export const hipsAt = th => ({ up: [0, Math.cos(th * D2R), -Math.sin(th * D2R)], front: [0, Math.sin(th * D2R), Math.cos(th * D2R)] });
// top: trunk level; pelvis y so the shoulders sit L above the wrists
const TOP = (() => { const h = hipsAt(90), B0 = bodyX([0, 0, 0], h), s = B0.shoulder('left'); return [0, CAL.WY + L - s[1], 0]; })();
const BT = bodyX(TOP, hipsAt(90));
export const HAND = s => { const S = BT.shoulder(s); return [S[0] + sg(s) * CAL.HX, CAL.WY, S[2]]; };
const KNEE_T = s => { const H = BT.hip(s), A0 = [sg(s) * CAL.FX, CAL.ANK_Y, 0]; const ky = CAL.ANK_Y + SH; return [sg(s) * CAL.FX, ky, H[2] + Math.sqrt(TH * TH - (H[1] - ky) ** 2 - (H[0] - sg(s) * CAL.FX) ** 2)]; };
export const ANK = s => { const K = KNEE_T(s); return [K[0], CAL.ANK_Y, K[2]]; };
export const pelvisOf = d => r4(CAL.P0.map((v, i) => v + (TOP[i] - v) * d));
export const tiltOf = d => { if (d >= 1 - 1e-9) return 90; const P = pelvisOf(d), H = HAND('left');
  return bisect(th => len(sub(bodyX(P, hipsAt(th)).shoulder('left'), H)) - L, 5, 100); };
// world -> chest (= rest) coordinates for the posed trunk (no waist turn)
function toChest(h, P) {
  const y = nrm(h.up), z = nrm(sub(h.front, mul(y, dot(h.front, y)))), x = nrm(cross(y, z)), W = bodyX(P, h).W;
  return { pt: p => { const v = sub(p, W); return add(REST.waist, [dot(v, x), dot(v, y), dot(v, z)]); }, dir: v => [dot(v, x), dot(v, y), dot(v, z)] };
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function handAt(s, d) {
  const th = tiltOf(d), h = hipsAt(th), P = pelvisOf(d), C = toChest(h, P);
  const W = C.pt(HAND(s)), S = REST.shoulder(s);
  const fing = C.dir([0, 0, 1]), palm = C.dir([0, -1, 0]);
  const pole = add(mul(add(S, W), 0.5), C.dir([0, 0.2, -0.3]));       // elbow points back (toward the head side), pit toward the feet
  const E = midJoint(S, W, UA, FA, pole);
  const xL = s === 'left' ? fing : mul(fing, -1), yL = mul(palm, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { W, E, pole, th, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(handAt(s, dOf(t)).W), finger: t => r4(handAt(s, dOf(t)).finger),
  normal: t => r4(handAt(s, dOf(t)).normal), poleUp: t => r4(handAt(s, dOf(t)).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(ANK(s)), rot: [], pole: r4([sg(s) * 0.25, 1.0, ANK(s)[2] + 0.3]) });
const P = build(DUR, {
  pelvis: t => pelvisOf(dOf(t)),
  hips: { up: t => r4(hipsAt(tiltOf(dOf(t))).up), front: t => r4(hipsAt(tiltOf(dOf(t))).front) },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: dOf });
export const probe = { dOf, pelvisOf, tiltOf, handAt, HAND, ANK, TOP, L };
export default {
  id: 'h-reverse-tabletop-hip-lift', name: '反向桌面抬髋', nameEn: 'Reverse Tabletop Hip Lift',
  sourceBatch: 'fitness-b12',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [1, 0.25, 0.25], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 560 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 2.0, 3.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
