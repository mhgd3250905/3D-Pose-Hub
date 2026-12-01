// vid-c-worlds-greatest-stretch 世界最伟大拉伸（右腿在前）(video clip library r5, 2026-12-01; tools/vid-library-r5; hark-qua brief).
// Not a training action: a video-library master, one loop rendered from two cameras (q34 / side) with the same spec, so both are
// identical frame by frame. Right leg in front only (no left side).
//   P1 high plank: arms straight, wrists ~under the shoulders (shoulders 2 cm ahead, see FX), body in one line.
//   P2 deep lunge: right foot steps to the OUTSIDE of the right hand, sole flat, right shin ~vertical (knee over the ankle); left leg
//      straight back, knee off the floor, toes tucked; hips down to about right-knee height; both palms flat. Hold 1 s.
//   P3 elbow sink: left palm stays, the right hand leaves the floor and the right elbow sinks along the inside of the right foot toward the
//      inner ankle (no floor contact), right knee pressed slightly out. Hold 1 s.
//   P4 rotate / reach: the chest opens to the right, right arm straight to the ceiling, both arms ~one vertical line, head follows the
//      right hand; the turn comes from the thorax (pelvis keeps facing the floor); left palm flat, left arm straight. Hold 1.5 s.
//   P5 rock back: right palm back on its spot, hips back (and toward the back knee, P5Z), left knee down on the mat, right knee straight,
//      right heel down / toes up, flat back. Hold 1 s. Then back through P2 to P1; frame 360 == frame 0 (12 s loop).
//   Timeline (s): P1 0-0.4 | step 0.4-1.7 | P2 1.7-2.7 | ->P3 2.7-3.7 | P3 3.7-4.7 | ->P4 4.7-6.3 | P4 6.3-7.8 | ->P5 7.8-9.0 |
//   P5 9.0-10.0 | ->P2 10.0-10.7 | ->P1 10.7-11.8 | P1 11.8-12. Every move is cosine-eased (slow in / slow out).
// Frame (serratus-A / t-high-plank-back-kick): head -X, body faces the floor, body left = +Z, floor y = 0 (mat top).
//
// How it is built: every pose value is computed HERE per frame (build() turns each function leaf into an exact per-frame track) from
// a copy of the hub engine's own rigid-body maths (drill-anim/page/engine.js body(): pelvis basis + hips rot, waist rotation in world
// axes about the posed waist point; hub rest joints / bone lengths measured on this model in the sandbox), so no in-page solver runs
// (solve.vars = []) and nothing drifts between frames:
//   - pelvis: mid-hip point + tilt per key pose; P2 / P5 hip positions are solved here so the left leg is straight (176 deg) and,
//     in P2, the right knee sits over the right ankle; in P5 so the left knee rests on the mat and the right leg is straight;
//   - trunk: chest.waist = [pitch about world Z, twist about the axis waist -> LEFT shoulder]. The pitch is solved each frame so the
//     left arm (both arms while both palms are down) is exactly 177 deg straight from the planted wrist; the twist turns the thorax
//     about the planted left shoulder, so the left arm stays straight and over its hand while the chest rolls down (P3) or opens to the
//     ceiling (P4); the pelvis orientation is not part of it (pelvis keeps facing the floor). V5 spreads the pelvis->torso turn over its
//     two spine segments (tools/v5/runtime/v5-hub.js fitSpine), i.e. a segmented thoracic / lumbar rotation; no rig change.
//   - hands: both are free WORLD hands (an explicit "planted-hand IK" for this action only). Planted = the hub floor-hand pose
//     (fingers forward, palm down) with the wrist 2 mm lower and the fingers turned 9 deg in (see LW / FIN). In the air the right arm
//     is driven by explicit upper-arm / forearm directions from the solved right shoulder (the elbow is passed as the IK pole, so it
//     lands exactly where computed): P3 elbow toward the inner ankle, P4 straight up (via a waypoint in front of the knee), lift-off /
//     landing on a small arc, never longer than the arm.
//   - feet: left = hub floor mode pivoting on the toe tip (contact point fixed); right = free world foot (plank toes-tucked pose <->
//     flat lunge foot <-> heel-down toes-up), planted values from the hub floor-foot contact table measured in the sandbox.
// Per-action switches only (no shared code changed): v5.scapulaShift off, v5r2 head / fingers (tools/flare2-moves-r3/v5/v5r2-ext.js).
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';

export const DUR = 12;
// ---- hub rest joints (training-human-v3 armfix rig as loaded by the vid recipes; E.R, sandbox 2026-12-01) and lengths (E.L)
const R = {
  pelvis: [0, 0.96332867, 0.0082285], waist: [0, 1.08534518, 0.00450109],
  leftShoulder: [0.1879072, 1.37005047, -0.0041962], rightShoulder: [-0.1879072, 1.37005027, -0.0041962],
  leftHip: [0.081543, 0.91573807, 0.0036963], rightHip: [-0.081543, 0.91573807, 0.0036963],
};
const UA = 0.25678053, FA = 0.22804645, TH = 0.40974002, SH = 0.41677254;
const reach = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
const ARM = reach(UA, FA, 177), LEG = reach(TH, SH, 176);
// ---- vector helpers
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, s) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * s) : a + (b - a) * s;
const slerpV = (a, b, s) => { a = nrm(a); b = nrm(b); const c = Math.min(1, Math.max(-1, dot(a, b))), w = Math.acos(c);
  if (w < 1e-6) return a; const k = Math.sin(w); return nrm(add(mul(a, Math.sin((1 - s) * w) / k), mul(b, Math.sin(s * w) / k))); };
const bisect = (f, a, b, n = 60) => { let fa = f(a); if ((fa > 0) === (f(b) > 0)) throw Error('bisect: no sign change in [' + a + ', ' + b + ']'); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
// ---- engine body(): pelvis basis (up -X, front -Y => rest X->+Z, Y->-X, Z->-Y) then hips.rot = [[Z, tau]]
const basis = v => [-v[1], -v[2], v[0]];
const HIPS_UP = [-1, 0, 0], HIPS_FRONT = [0, -1, 0];
const pelvisRot = (tau, v) => rot(basis(v), [0, 0, 1], tau);
const MIDHIP_OFF = sub(lerp(R.leftHip, R.rightHip, 0.5), R.pelvis);
const pelvisFromMidHip = (H, tau) => sub(H, pelvisRot(tau, MIDHIP_OFF));
const low = (P, tau, src) => add(P, pelvisRot(tau, sub(src, R.pelvis)));
// upper body: point carried by the chest for waist rotation list [[Z, pitch], [axis, twist]] (world axes about the posed waist)
function upper(P, tau, pitch, axis, twist, src) {
  const W = low(P, tau, R.waist); let d = pelvisRot(tau, sub(src, R.waist));
  d = rot(d, [0, 0, 1], pitch); if (twist) d = rot(d, axis, twist); return add(W, d);
}
// ---- fixed contacts
// planted wrists: the hub floor-hand pose (wrist 31.0 mm up for a flat palm) lowered 2 mm, because the V5 palm drawn on that pose
// floats 2.6-4 mm over the mat (sandbox v2 check); fingers turned 9 deg inward, so the V5 middle finger (13.7 deg turned out on the
// hub floor pose) points ~5 deg out of straight ahead
const LW = [0, 0.0290, 0.19], RW = [0, 0.0290, -0.19], FIN = 9;
const FING = s => [-Math.cos(FIN * Math.PI / 180), 0, (s === 'left' ? -1 : 1) * Math.sin(FIN * Math.PI / 180)];
// plank feet 2 cm further back than serratus-A (1.23 instead of 1.21): the P1 shoulders sit 2 cm ahead of the wrists (arms 2.5 deg
// off vertical). 4 cm (shoulders exactly over the wrists) moves the lunge foot - and so the P5 hips - back so far that the palms can
// no longer reach the floor with straight arms in P5 (sandbox v3: both wrists clamped, palms 7-9 mm above the mat).
const FX = 1.23, LEFT_TOE_CONTACT_X = FX - 0.0257;               // plank left foot (floor at x FX, pitch 64) toe-tip contact
// hub floor-foot table (heading -90): pitch -> [ankle height, contact x offset from the ankle]
const FOOT = [[-30, 0.0947, -0.0035], [-25, 0.0946, 0.0042], [-20, 0.0938, 0.0119], [-15, 0.0923, 0.019], [-10, 0.0901, 0.0249], [-5, 0.0873, 0.0265],
  [0, 0.0840, 0.0280], [55, 0.2322, -0.0619], [60, 0.2367, -0.0418], [64, 0.2391, -0.0257], [70, 0.2405, -0.0012]];
const footAt = p => { for (let i = 0; i < FOOT.length - 1; i++) { const [a, ya, xa] = FOOT[i], [b, yb, xb] = FOOT[i + 1];
  if (p >= a && p <= b) { const s = (p - a) / (b - a); return [ya + (yb - ya) * s, xa + (xb - xa) * s]; } } throw Error('foot pitch ' + p); };
// left foot: floor mode, pivot on the toe tip (pitch 55..70): ankle x so the tip contact stays at LEFT_TOE_CONTACT_X
const leftAnkle = p => [LEFT_TOE_CONTACT_X - footAt(p)[1], footAt(p)[0], 0.10];
// right foot planted: heading HR; for pitch <= 0 the heel contact (x offset table, rotated by the heading) is the pivot
const HR = -95, FWD = [Math.sin(HR * Math.PI / 180), 0, Math.cos(HR * Math.PI / 180)];
const RF_PLANK = { ankle: [FX, 0.2391, -0.10], heading: -90, pitch: 64 };

// ---- key poses
// P1 plank: the published serratus-A / t-high-plank plank on this body (hips at mid-hip [0.402, 0.411], pelvis tilt -12.1)
const K1 = { H: [0.4020 + FX - 1.21, 0.4109, 0], tau: -12.1, lp: 64 };
// P2 lunge: hips at y 0.47; x solved so the left leg (toe tip fixed, pitch 60) is 176 deg; right ankle placed so the vertical
// right shin's knee is TH from the right hip (knee over the ankle)
const P2Y = 0.47, P2LP = 60, RZ = -0.35;
const p2x = bisect(x => len(sub(leftAnkle(P2LP), [x, P2Y, 0.0815])) - LEG, 0.2, 0.9);
const RA2 = (() => { const hip = [p2x, P2Y, -0.0815], kneeY = 0.0840 + SH; const dz = RZ - hip[2], dy = kneeY - hip[1];
  const dx = Math.sqrt(TH * TH - dz * dz - dy * dy); return [p2x - dx, 0.0840, RZ]; })();
const HEEL = add(RA2, mul(FWD, -footAt(0)[1]));   // heel contact of the flat right foot (fixed through P2..P5)
const rightAnkleHeel = p => { const [y, dx] = footAt(p); const a = sub(HEEL, mul(FWD, -dx)); return [a[0], y, a[2]]; };
const K2 = { H: [p2x, P2Y, 0], tau: -24, lp: P2LP };
// P5 rock back: left foot pitch 64 (toe tip fixed), left knee on the mat (knee joint KNEE_Y up), right heel pivot pitch -25,
// right leg straight (176 deg): solve the left thigh angle phi (from vertical, + = hips forward toward the head)
// The hips also shift toward the back (left) knee by P5Z: with the pelvis centred the straight right leg runs exactly where the right
// shoulder / upper arm are (hands stay on their P1 spots), so the trunk sits to the left of (inside) the front leg, weight over the
// back knee; the left knee is under the left hip.
const KNEE_Y = 0.033, P5RP = -25, P5Z = 0.10;
const LA5 = leftAnkle(64);
const K5knee = (() => { const dy = LA5[1] - KNEE_Y, dz = P5Z + 0.0815 - LA5[2]; return [LA5[0] - Math.sqrt(SH * SH - dy * dy - dz * dz), KNEE_Y, P5Z + 0.0815]; })();
const hip5 = phi => add(K5knee, mul([-Math.sin(phi * Math.PI / 180), Math.cos(phi * Math.PI / 180), 0], TH));   // left hip
export const KR5 = 176;   // P5 right knee (deg)
const phi5 = bisect(phi => { const h = hip5(phi); return len(sub(rightAnkleHeel(P5RP), [h[0], h[1], P5Z - 0.0815])) - reach(TH, SH, KR5); }, -30, 40);
const K5 = { H: [hip5(phi5)[0], hip5(phi5)[1], P5Z], tau: 20, lp: 64 };

// ---- timeline: u = pose index (0 P1, 1 P2, 2 P3, 3 P4, 4 P5, 5 P2', 6 P1'), cosine-eased between keys (slow in, slow out)
const UK = [[0, 0], [0.4, 0], [1.7, 1], [2.7, 1], [3.7, 2], [4.7, 2], [6.3, 3], [7.8, 3], [9.0, 4], [10.0, 4], [10.7, 5], [11.8, 6], [12, 6]];
export function phase(t) {
  t = ((t % DUR) + DUR) % DUR;
  for (let i = 0; i < UK.length - 1; i++) { const [ta, ua] = UK[i], [tb, ub] = UK[i + 1];
    if (t >= ta && t < tb) { if (ua === ub) return { seg: ua, e: 0, hold: true }; const s = (t - ta) / (tb - ta); return { seg: ua, e: (1 - Math.cos(Math.PI * s)) / 2, s, hold: false }; } }
  return { seg: 6, e: 0, hold: true };
}
// per-pose scalars: [P1, P2, P3, P4, P5, P2', P1']
const POSE = i => [0, 1, 2, 3, 4, 1, 0][i];
const at = (vals, t) => { const p = phase(t); const a = vals[POSE(p.seg)], b = p.hold ? a : vals[POSE(p.seg + 1)]; return lerp(a, b, p.e); };
const KP = [K1, K2, K2, K2, K5];
export const TW3 = -30, TW4 = 88;           // thorax twist about waist->left shoulder (deg; + = chest opens to the right / ceiling)
const TWIST = [0, 0, TW3, TW4, 0];
const twistAt = t => at(TWIST, t);
// trunk pitch: the FIRST pitch (scanning from an upright trunk toward more flexion) at which the left arm is exactly ARM long, i.e.
// the highest trunk that still reaches the planted hand with a straight arm; if no pitch reaches (P5 hips far back: the distance
// curve's minimum sits a few mm above ARM), the pitch of the closest approach. Both are continuous in t.
function pitchSolve(f) {
  let prev = f(-40), pp = -40, best = { pt: -40, d: prev };
  for (let pt = -39.5; pt <= 100; pt += 0.5) { const d = f(pt); if (d < best.d) best = { pt, d };
    if (prev > 0 && d <= 0) return bisect(f, pp, pt); prev = d; pp = pt; }
  let a = best.pt - 0.5, b = best.pt + 0.5; for (let i = 0; i < 50; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; }
  return (a + b) / 2;
}
export const pose = t => {
  const p = phase(t);
  const H = at(KP.map(k => k.H), t), tau = at(KP.map(k => k.tau), t), lp = at(KP.map(k => k.lp), t);
  // (the hips stay on their straight P1 <-> P2 path while the right foot swings: lifting them over-stretched the straight left leg)
  const swing = (p.seg === 0 || p.seg === 5) && !p.hold ? Math.sin(Math.PI * p.e) : 0;
  const Hs = H;
  const P = pelvisFromMidHip(Hs, tau);
  const twist = twistAt(t);
  // pitch: left arm exactly ARM from the planted left wrist (twist about the left shoulder does not move it)
  const LSof = pitch => upper(P, tau, pitch, [1, 0, 0], 0, R.leftShoulder);
  const RSof = pitch => upper(P, tau, pitch, [1, 0, 0], 0, R.rightShoulder);
  // both palms down (no twist): the longer of the two arms decides (P5's shifted hips make them differ by a few mm)
  const both = twistAt(t) === 0;
  const pitch = pitchSolve(pt => Math.max(len(sub(LSof(pt), LW)), both ? len(sub(RSof(pt), RW)) : 0) - ARM);
  const LS = LSof(pitch), Wst = low(P, tau, R.waist), axis = nrm(sub(LS, Wst));
  // twist sign: + opens the chest to the right (right shoulder up); rotation by -twist about the axis toward the head/left
  const tw = -twist;
  const RS = upper(P, tau, pitch, axis, tw, R.rightShoulder);
  return { p, P, tau, pitch, axis, tw, LS, RS, lp, Hs, swing };
};
// ---- right arm (free world hand)
const elbowOf = (S, W, pole) => { const u = sub(W, S); let d = Math.min(len(u), UA + FA - 1e-6); const un = nrm(u);
  const ap = (UA * UA - FA * FA + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UA * UA - ap * ap)); let n = sub(pole, S); n = nrm(sub(n, mul(un, dot(n, un))));
  return add(add(S, mul(un, ap)), mul(n, h)); };
// planted arm: chest-frame pole like serratus-A ([-0.30, 0.95, 0.10] rest, carried by the chest)
const plantPole = q => upper(q.P, q.tau, q.pitch, q.axis, q.tw, add(R.rightShoulder, [-0.30, 0.95 - 1.37, 0.10]));
const plantDirs = q => { const E = elbowOf(q.RS, RW, plantPole(q)); return { u: nrm(sub(E, q.RS)), v: nrm(sub(RW, E)) }; };
// P3: upper arm from the right shoulder toward the inner side of the right ankle; forearm forward along the floor, a little down / in
const AIN = add(RA2, [-0.045, 0.02, 0.08]);
const P3V = nrm([-1, -0.12, 0.22]);
const UP = [0, 1, 0];
const q3 = pose(4.2), q5 = pose(9.5), q2 = pose(2.2);
const U3 = nrm(sub(AIN, q3.RS));
const D5 = plantDirs(q5), D2 = plantDirs(q2);
export const ARMKEY = { U3, P3V, D2, D5 };
// hand orientation (world finger / palm normal): planted fingers -X palm down; P3 relaxed along the forearm, palm in/down;
// P4 fingers up, palm toward the head side (-X)
const HF = { plant: [FING('right'), [0, -1, 0]], p3: [P3V, nrm([0.1, -0.75, 0.66])], p4: [UP, [-1, 0, 0]] };
const perp = (a, ax) => { ax = nrm(ax); return sub(a, mul(ax, dot(a, ax))); };
const bendOf = (S, E, W) => nrm(perp(sub(E, S), sub(W, S)));
const B2 = bendOf(q2.RS, add(q2.RS, mul(D2.u, UA)), RW), B5 = bendOf(q5.RS, add(q5.RS, mul(D5.u, UA)), RW);
const B3 = nrm(perp(sub(P3V, U3), U3));   // P3 elbow bend direction (forearm side of the upper arm)
const B4 = [1, 0, 0];                     // P4 straight arm: elbow would fold toward the feet (palm faces the head side)
const bez = (A, M, B, e) => { const C = sub(mul(M, 2), mul(add(A, B), 0.5)); return nrm(add(add(mul(A, (1 - e) ** 2), mul(C, 2 * e * (1 - e))), mul(B, e * e))); };
const UM = nrm([-0.72, 0.24, -0.64]), VM = nrm([-0.2, 0.95, -0.2]), BM = nrm(perp(sub(VM, UM), UM));   // P3->P4 waypoint (elbow forward of the knee)
export function rightArm(t) {
  const q = pose(t), p = q.p;
  let u, v, hf, b, k = 'plant';
  const sl = (a, c) => slerpV(a, c, p.e), sl2 = (a, c) => [slerpV(a[0], c[0], p.e), slerpV(a[1], c[1], p.e)];
  if (p.seg === 1 && !p.hold) { u = sl(D2.u, U3); v = sl(D2.v, P3V); hf = sl2(HF.plant, HF.p3); b = sl(B2, B3); k = 'lift'; }
  else if (p.seg === 2 && p.hold) { u = U3; v = P3V; hf = HF.p3; b = B3; k = 'p3'; }
  else if (p.seg === 2) {
    // P3 -> P4 through a waypoint: the elbow first comes forward / up IN FRONT of the right knee (the direct arc swept the arm through
    // the knee and thigh, sandbox v4: -37 mm), then the arm straightens to the ceiling as the chest finishes opening. Smooth path:
    // normalised quadratic Bezier through the waypoint at mid-segment (no stop at the waypoint).
    u = bez(U3, UM, UP, p.e); v = bez(P3V, VM, UP, p.e); hf = sl2(HF.p3, HF.p4); b = bez(B3, BM, B4, p.e); k = 'reach'; }
  else if (p.seg === 3 && p.hold) { u = UP; v = UP; hf = HF.p4; b = B4; k = 'p4'; }
  else if (p.seg === 3) { u = sl(UP, D5.u); v = sl(UP, D5.v); hf = sl2(HF.p4, HF.plant); b = sl(B4, B5); k = 'down'; }
  if (k === 'plant') return { wrist: RW, pole: plantPole(q), finger: HF.plant[0], normal: HF.plant[1], k };
  let E = add(q.RS, mul(u, UA)), W = add(E, mul(v, FA));
  // a straight arm is placed 0.15 mm short of full length (= elbow ~177 deg; at full length the IK reports a wrist clamp every frame,
  // and 1 mm short already bends the elbow to 172.6 deg)
  if (dot(u, v) > 0.9995) { W = add(q.RS, mul(u, UA + FA - 0.00015)); E = add(q.RS, mul(u, UA)); }
  // leaving / reaching the floor: the hand rises off its spot first (arc), so the fingers never brush the mat
  if (k === 'lift' || k === 'down') { W[1] += 0.07 * Math.sin(Math.PI * p.e);
    const d = sub(W, q.RS), L = len(d), Lmax = UA + FA - 0.00015; if (L > Lmax) W = add(q.RS, mul(d, Lmax / L)); }   // never past arm length
  return { wrist: W, pole: add(E, mul(nrm(perp(b, sub(W, q.RS))), 0.1)), finger: hf[0], normal: hf[1], k, E };
}
// ---- right foot (free world)
export function rightFoot(t) {
  const p = phase(t);
  const plank = RF_PLANK, flat = { ankle: rightAnkleHeel(0), heading: HR, pitch: 0 }, back = { ankle: rightAnkleHeel(P5RP), heading: HR, pitch: P5RP };
  const F = [plank, flat, flat, flat, back, flat, plank];
  const a = F[p.seg], b = p.hold ? a : F[p.seg + 1];
  if (!p.hold && (p.seg === 3 || p.seg === 4)) { const pt = lerp(a.pitch, b.pitch, p.e); return { ankle: rightAnkleHeel(pt), heading: HR, pitch: pt }; }
  // swing (seg 0 forward, seg 5 back): ankle on a raised arc, the foot turns from toes-tucked to flat; toe clearance kept by lifting
  const e = p.e, ank = lerp(a.ankle, b.ankle, e);
  if (!p.hold && (p.seg === 0 || p.seg === 5)) ank[1] += 0.11 * Math.sin(Math.PI * e);
  return { ankle: ank, heading: lerp(a.heading, b.heading, e), pitch: lerp(a.pitch, b.pitch, e) };
}
// right knee pole: over / slightly outside the knee (P3 presses the knee out)
function rightKneePole(t) { const f = rightFoot(t), q = pose(t), p = q.p, hip = low(q.P, q.tau, R.rightHip);
  const out = at([0.0, 0.0, 0.06, 0.03, 0.0], t);
  const planted = add(lerp(hip, f.ankle, 0.5), [-0.25, 0.25, -0.18 - out]);
  if (p.hold || !(p.seg === 0 || p.seg === 5)) return planted;
  // swing: the knee drives forward / up under the body and a little out (passes outside the right arm)
  const sw = add(hip, [-0.45, 0.05, -0.2]), k = Math.sin(Math.PI * p.e);
  return lerp(planted, sw, k);
}
// ---- head (v5r2 [flex, lat, rot] deg in the torso frame) and fingers
const HEAD = [[0, 0, 0], [-22, 0, 0], [-12, 0, -14], [-12, 0, -52], [-32, 0, 0]];
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand
const RH = [SPREAD, SPREAD, mix({ relax: 0.75 }), mix({ relax: 0.15 }), SPREAD];

const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: HIPS_UP, front: HIPS_FRONT, rot: [[[0, 0, 1], t => +pose(t).tau.toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +pose(t).pitch.toFixed(4)], [t => r4(pose(t).axis), t => +pose(t).tw.toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: LW, finger: FING('left'), normal: [0, -1, 0], poleUp: [0.30, 0.95, 0.10] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(rightArm(t).wrist), finger: t => r4(rightArm(t).finger), normal: t => r4(rightArm(t).normal), pole: t => r4(rightArm(t).pole) },
  },
  feet: {
    left: { mode: 'floor', at: [t => +leftAnkle(pose(t).lp)[0].toFixed(5), 0.10], heading: -90, pitch: t => +pose(t).lp.toFixed(4) },
    right: { mode: 'free', frame: 'world', ankle: t => r4(rightFoot(t).ankle),
      rot: [[[1, 0, 0], t => +rightFoot(t).pitch.toFixed(4)], [[0, 1, 0], t => +rightFoot(t).heading.toFixed(4)]], pole: t => r4(rightKneePole(t)) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, {});

const headAt = t => at(HEAD, t), handAt = t => at(RH, t);
export default {
  id: 'vid-c-worlds-greatest-stretch', name: '世界最伟大拉伸（右腿在前）', nameEn: "World's Greatest Stretch (right leg forward)",
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: false },
  v5r2: { fps: 30, head: perFrame(DUR, t => headAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, () => SPREAD), right: perFrame(DUR, t => handAt(t).map(x => +x.toFixed(2))) } },
  highlight: { groups: ['hip-flexors'], side: 'left', pulseAt: [2.2, 7.0, 9.5], pulseWidth: 0.8, pulseBase: 0.3 },
  camera: { dir: [-0.7, 0.35, -0.7], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'rightWrist'], pad: 0.12, k: 1, drift: 0, at: 7.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 7.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.47, 0, -0.06], size: [1.83, 0.75, 0.006] }],
  keyFrames: [0.25, 2.2, 4.2, 7.0, 9.5],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: ['torso|thighR'] },
  vid: { library: 'vid-library-r5', status: 'draft-sample', reviewed: false, releaseEligible: false,
    keyPoses: { P1: 0.25, P2: 2.2, P3: 4.2, P4: 7.0, P5: 9.5 } },
};
