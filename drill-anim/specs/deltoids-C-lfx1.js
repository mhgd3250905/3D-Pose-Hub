// deltoids-C-lfx1 (legacy-fix r1 batch 5u, 2026-11-22, codex/legacy-fix-r1): built on deltoids-C-r1 (unchanged file; ground-contact,
// left-hand-on-thigh and ROM fixes all kept). Wrist screen b5: the right hand hung in front of the chest in a "stop" gesture (palm
// forward, fingers up, wrist bent back 114 deg / dev 29 deg at f0, 61-114 deg over the press) and never closed on the bar.
// hark-sk (2026-11-22 02:01): close the hand on the landmine sleeve with the native 32 mm grasp, no pipeline change.
// Change (right arm + bar only; legs, trunk, left arm, timing, camera untouched):
//  1. Hand: V5 native grasp v5.grip (tools/v5/runtime/v5-hub.js, opt-in per action): the V5 right hand's fingers and thumb are wrapped
//     once at install around a 32 mm cylinder (r 0.016 = the hub grip r of assets/grip-right.json) whose axis is the hand bone +Z
//     (across the palm, thumb side) through (cx, cy) below; no dumbbell. Thumb wrap starts nearer the wrist (thumbXs -0.06, thumbLift
//     0.006) so the thumb closes over the bar too (with the default thumb setting no thumb vertex reached the bar). cx / cy = the hub's baked grip centre (P.bakeGrip right, hand
//     bone frame, measured in the sandbox: c = (-0.09564, -0.02992, -0.00102)), so the bar line, which the landmine prop draws through
//     that centre, runs along the wrapped fist's axis.
//  2. Grip geometry: the bar now runs along the hand bone +Z axis (thumb / index side toward the lifter, little finger toward the pivot),
//     instead of the baked power-grip axis; in this spec's hand frame (F finger, N palm, S = F x N; F/N calibrated on the hub hand bone:
//     F = R(-0.9825, 0.0548, 0.1778), N = R(-0.0607, -0.9978, -0.0276)) that axis is gL below and the centre is cL. Prop shift 0
//     (was -0.03): the aim point is the grip centre itself, so the sleeve end stops ~4 cm past the index side, the cap 2.5 cm further.
//  3. Arm path re-set so the wrist stays near neutral with the forearm under the bar: rack position higher and closer (wrist at
//     shoulder height in front of the right shoulder, elbow down and slightly out), palm facing in (neutral grip), elbow pole low/out
//     at the start, lockout direction steeper; pivot re-solved so start and lockout grips are equidistant (bar 1.91 m, was 2.03 m).
//     Palm hint blends from N0 to N1 over the press.
// Sandbox audit (audit-cf2 install, --crotchfix r2, stride 10): right wrist ext -15..11 deg / dev -14..21 deg (r1: 61..114 / 5..33);
// elbow 193 mm below the shoulder at start/end (lockout +166, arm straight, as before); hand on the bar -0.5..-0.2 mm, bar axis on the
// fist axis (offset <= 0.01 mm, angle <= 0.65 deg) and rigid with the hand bone every frame; sleeve end 18-19 mm past the hand; bar cap
// >= 39.7 mm from the head; analyze: only the old S2 knee-inside-foot (TRIAGE false positive).
import base from './deltoids-C-r1.js';
const v = { add: (a, b, k = 1) => a.map((x, i) => x + k * b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(...a), unit: a => { const n = Math.hypot(...a); return a.map(x => x / n); } };
const r4 = a => a.map(x => +x.toFixed(5));
const DEG = Math.PI / 180;
// grip in this spec's hand frame: axis = hand bone +Z, centre = hub baked grip centre (see header)
const gL = v.unit([0.17786, -0.02763, 0.98366]), cL = [0.09215, 0.03569, -0.01669];
const GRIP_BONE = { cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };   // thumb: wrap starts 15 mm nearer the wrist, lift 6 mm (sandbox gripsim.py: thumb 123 vertices on the bar, was 0)
const frameFor = (d, n0) => {
  const e1 = v.unit(v.sub([0, 1, 0], gL.map(x => x * gL[1]))), e2 = v.cross(gL, e1);
  const w1 = v.unit(v.sub(n0, d.map(x => x * v.dot(n0, d)))), w2 = v.cross(d, w1);
  const R = x => { const a = v.dot(x, gL), b = v.dot(x, e1), c = v.dot(x, e2); return [0, 1, 2].map(i => a * d[i] + b * w1[i] + c * w2[i]); };
  return { F: R([1, 0, 0]), N: R([0, 1, 0]), S: R([0, 0, 1]), R };
};
const SH = [-0.1879, 0.8967, 0.0526];                                  // right shoulder (V5 rightUpperArm, kneeling, measured)
const UA = 0.25678, FA = 0.22805, reach = ang => Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(ang * DEG));
const N0 = v.unit([0.9755, -0.2201, -0.9283]), N1 = v.unit([0.9263, 0.3768, -0.9896]);   // palm hints: start, lockout
const W0 = [-0.1486, 0.9066, 0.2324];                                  // wrist at the start (rack: shoulder height, in front)
const U1 = v.unit([0.0919, 0.7054, 0.8271]);                           // locked-out arm direction
const W1 = v.add(SH, U1, reach(179.5));
const POLE0 = [-0.4284, 0.388, 0.0827], POLE1 = [-0.4474, 0.8503, 0.2779];
let PIV = [-0.04, 0, 1.95], PIVT = v.add(PIV, [0, 0.055, 0]);
const grip = (w, d, n0) => v.add(w, frameFor(d, n0).R(cL));
const solveD = (w, n0) => { let d = v.unit(v.sub(w, PIVT)); for (let i = 0; i < 8; i++) d = v.unit(v.sub(grip(w, d, n0), PIVT)); return d; };
let D0, C0, D1, C1;
for (let it = 0; it < 40; it++) { D0 = solveD(W0, N0); C0 = grip(W0, D0, N0); D1 = solveD(W1, N1); C1 = grip(W1, D1, N1);
  const y = PIVT[1], x = PIVT[0], n2 = a => a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
  const z = (n2(C1) - n2(C0) - 2 * x * (C1[0] - C0[0]) - 2 * y * (C1[1] - C0[1])) / (2 * (C1[2] - C0[2]));
  PIV = [PIV[0], 0, +z.toFixed(4)]; PIVT = v.add(PIV, [0, 0.055, 0]); }
D0 = solveD(W0, N0); C0 = grip(W0, D0, N0); D1 = solveD(W1, N1); C1 = grip(W1, D1, N1);
const L0 = v.len(v.sub(C0, PIVT)), L1 = v.len(v.sub(C1, PIVT)), LG = (L0 + L1) / 2;
const slerp = (a, b, q) => { const om = Math.acos(Math.min(1, v.dot(a, b))), s = Math.sin(om); return om < 1e-6 ? a : [0, 1, 2].map(i => (Math.sin((1 - q) * om) * a[i] + Math.sin(q * om) * b[i]) / s); };
const wristAt = q => { const d = slerp(D0, D1, q), n0 = v.unit(v.add(N0.map(x => x * (1 - q)), N1, q)), C = v.add(PIVT, d, LG), f = frameFor(d, n0); return { w: v.sub(C, f.R(cL)), f }; };
const E0 = wristAt(0), E1 = wristAt(1);
const cosE = u => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
const qAt = t => { const r = t % 4; return r < 0.4 ? 0 : r < 1.6 ? cosE((r - 0.4) / 1.2) : r < 2.4 ? 1 : r < 3.6 ? 1 - cosE((r - 2.4) / 1.2) : 0; };
const KEYS = { press: [], offX: [], offY: [], offZ: [] };
for (let k = 0; k < 240; k++) { const t = k / 30, q = qAt(t), W = wristAt(q).w;
  KEYS.press.push([t, +q.toFixed(5), 'linear']);
  ['offX', 'offY', 'offZ'].forEach((n, i) => KEYS[n].push([t, +(W[i] - (E0.w[i] + q * (E1.w[i] - E0.w[i]))).toFixed(5), 'linear'])); }
const unit = i => r4(E0.w.map((x, j) => x + (i === j ? 1 : 0)));
const s = structuredClone(base);
s.id = 'deltoids-C-lfx1';
s.revisionOf = 'deltoids-C-r1';
s.timeline = { ...s.timeline, tracks: KEYS };
s.pose.base.hands.right = { ...s.pose.base.hands.right, wrist: r4(E0.w), finger: r4(E0.f.F), normal: r4(E0.f.N), pole: POLE0 };
s.pose.deltas = { ...s.pose.deltas,
  press: { ...s.pose.deltas.press, hands: { ...(s.pose.deltas.press.hands || {}), right: { wrist: r4(E1.w), finger: r4(E1.f.F), normal: r4(E1.f.N), pole: POLE1 } } },
  offX: { hands: { right: { wrist: unit(0) } } }, offY: { hands: { right: { wrist: unit(1) } } }, offZ: { hands: { right: { wrist: unit(2) } } } };
s.props = s.props.map(p => p.type === 'landmine' ? { ...p, pivot: PIV, shift: 0 } : p);
s.v5 = { ...(s.v5 || {}), grip: { side: 'right', dumbbell: false, ...GRIP_BONE } };
export const _debug = { L0, L1, LG, C0, C1, D0, D1, PIV, W0, W1, E0w: E0.w, E1w: E1.w };
export default s;
