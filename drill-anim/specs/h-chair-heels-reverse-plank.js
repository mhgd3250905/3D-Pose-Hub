// h-chair-heels-reverse-plank 脚跟搭椅反向平板 (reverse plank with the heels on a chair) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云中L撑 BV185nk6xECr / 云上螃蟹② BV1zvpn6JEuL (candidates-yao-w1 #10).
// Sit on the floor facing a chair, hands on the floor beside / behind the hips (fingers toward the feet), legs straight, both heels
// on the front of the seat. Press the floor away and lift the hips until shoulders, hips and heels make one line (body almost level,
// arms straight and vertical under the shoulders), hold, lower until the seat is just above the floor. Hands and heels stay put.
// Frame as h-reverse-tabletop-hip-lift (fitness-b12): head toward -Z, feet toward +Z, belly up at the top, body left = +X.
// Closed form, no solver. Top pose by construction: trunk level, straight arms (elbow ARM deg) vertical under the shoulders, wrists at
// WY; the straight legs (knee KNEE deg) run from the hips to ankles at seat height + ANKH. Hands and ankles are then fixed world
// points. For a lift d the hips travel on the circle around the ankle (legs keep their straight-knee length) from the bottom angle to
// the top angle, and the trunk tilt (0 = upright, 90 = level) is solved so the shoulder-to-wrist distance stays the straight-arm reach.
// The foot turns with the shin (toes up, PF deg relaxed), rocking on the heel. Head: V5 head flexion HEAD deg (chin slightly tucked).
// Loop 6 s = 1 rep: low 0-0.5, up 0.5-2.0, hold 2.0-4.0, down 4.0-5.5, low 5.5-6.0 (1 s of exact neutral straddles the loop point).
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, add, sub, mul, nrm, dot, cross, len, bisect, bodyX, midJoint, reach, win } from './_fb3h-body.mjs';

const DUR = 6, D2R = Math.PI / 180;
export const CAL = { ARM: 176, KNEE: 176, WY: 0.028, SEAT: 0.45, ANKH: 0.078, ANKB: 0.094, PB: 0.15, PF: 25, FX: 0.0, HEAD: 28 };
export const dOf = t => { const x = ((t % DUR) + DUR) % DUR; return x < 3 ? win(x, 0.5, 2.0) : 1 - win(x, 4.0, 5.5); };
const L = reach(UA, FA, CAL.ARM), LG = reach(TH, SH, CAL.KNEE);
export const hipsAt = th => ({ up: [0, Math.cos(th * D2R), -Math.sin(th * D2R)], front: [0, Math.sin(th * D2R), Math.cos(th * D2R)] });
const TOP = (() => { const h = hipsAt(90), s = bodyX([0, 0, 0], h).shoulder('left'); return [0, CAL.WY + L - s[1], 0]; })();
const BT = bodyX(TOP, hipsAt(90));
export const HAND = s => { const S = BT.shoulder(s); return [S[0], CAL.WY, S[2]]; };
const AY = CAL.SEAT + CAL.ANKH;
const ANK0 = s => { const H = BT.hip(s); return [H[0] + sg(s) * CAL.FX, AY, H[2] + Math.sqrt(LG * LG - (H[1] - AY) ** 2 - CAL.FX ** 2)]; };
// the heel rocks: as the legs tilt up (phi, deg) the foot turns toward flat and the lowest heel point drops, so the ankle rides up
// linearly with phi from ANKH (legs level) to ANKB (bottom angle PHI_REF) to keep the heel on the seat
const PHI_REF = 29.6;
export const ANK = (s, phi = 0) => { const A = ANK0(s); return [A[0], A[1] + (CAL.ANKB - CAL.ANKH) * Math.max(0, phi - PHI_T) / PHI_REF, A[2]]; };
// hip offset from the pelvis for a trunk tilt (world)
const hipOff = (s, th) => sub(bodyX([0, 0, 0], hipsAt(th)).hip(s), [0, 0, 0]);
// leg angle (deg, hip below the ankle, toward the head) -> hip point on the ankle circle
const hipAt = (s, phi) => { const A = ANK(s, phi); return add(A, mul([0, -Math.sin(phi * D2R), -Math.cos(phi * D2R)], Math.sqrt(LG * LG - CAL.FX ** 2))); };
const pelvisFor = (phi, th) => sub(hipAt('left', phi), hipOff('left', th));
const thFor = phi => bisect(th => len(sub(bodyX(pelvisFor(phi, th), hipsAt(th)).shoulder('left'), HAND('left'))) - L, 10, 90.0001);
const PHI_T = Math.asin((AY - BT.hip('left')[1]) / LG) / D2R;   // ~0 (legs level at the top)
export const PHI_B = bisect(phi => pelvisFor(phi, thFor(phi))[1] - CAL.PB, PHI_T + 1, 60);
const cache = new Map();
export const stateOf = d => { const k = d.toFixed(6); if (cache.has(k)) return cache.get(k);
  const phi = PHI_B + (PHI_T - PHI_B) * d, th = d >= 1 - 1e-9 ? 90 : thFor(phi), P = d >= 1 - 1e-9 ? TOP : pelvisFor(phi, th);
  const v = { phi, th, P: r4(P) }; cache.set(k, v); return v; };
function toChest(h, P) {
  const y = nrm(h.up), z = nrm(sub(h.front, mul(y, dot(h.front, y)))), x = nrm(cross(y, z)), W = bodyX(P, h).W;
  return { pt: p => { const v = sub(p, W); return add(REST.waist, [dot(v, x), dot(v, y), dot(v, z)]); }, dir: v => [dot(v, x), dot(v, y), dot(v, z)] };
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function handAt(s, d) {
  const { th, P } = stateOf(d), h = hipsAt(th), C = toChest(h, P);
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
// foot turns with the shin: rest foot (toes +Z) about +X by -(90 - phi) + PF (phi = leg angle, ankle above the hip)
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(ANK(s, stateOf(dOf(t)).phi)), rot: [[[1, 0, 0], t => +(-(90 - stateOf(dOf(t)).phi) + CAL.PF).toFixed(4)]],
  pole: r4([sg(s) * 0.25, 1.2, ANK(s)[2] - 0.4]) });
const P = build(DUR, {
  pelvis: t => stateOf(dOf(t)).P,
  hips: { up: t => r4(hipsAt(stateOf(dOf(t)).th).up), front: t => r4(hipsAt(stateOf(dOf(t)).th).front) },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: dOf });
const SEAT_Z = r4(ANK('left'))[2] + 0.20;   // seat front edge 1 cm behind the ankle: the heels rest on the front of the seat
export const probe = { dOf, stateOf, handAt, HAND, ANK, TOP, L, LG, PHI_T, PHI_B, SEAT_Z };
export default {
  id: 'h-chair-heels-reverse-plank', name: '脚跟搭椅反向平板', nameEn: 'Heels-on-Chair Reverse Plank',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [1, 0.25, 0.25], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 640, cx: 512, cy: 560 },
  stillAt: 3.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'chair', at: [0, 0, SEAT_Z], yaw: 180, height: CAL.SEAT, width: 0.44, depth: 0.42 }],
  keyFrames: [0.25, 1.25, 3.0, 4.75],
  // r2 (hark-sk review): the hub head is rigid with the chest, which read as the head thrown back at the low position; V5 head
  // flexion HEAD deg keeps the head in line with the trunk, chin slightly tucked, through the whole rep
  v5: { headFlexDeg: CAL.HEAD },
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
