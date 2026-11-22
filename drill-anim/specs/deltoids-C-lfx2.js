// deltoids-C-lfx2 (legacy-fix r1 batch 5v, 2026-11-22, codex/legacy-fix-r1): built on deltoids-C-lfx1 (unchanged file; v5.grip fist,
// wrist path, pivot, bar length, lockout all kept). hark-sk b5u review: grip and wrist OK, but at the start/end frames the bar end sat
// right in front of the mouth and chin ("biting the bar": lfx1 grip centre near the midline, x -0.068 / y 0.959, cap 26 mm from the
// chin mesh).
// Change (start/end rack of the right arm only; legs, trunk, left arm, timing, camera, grip, props untouched):
//  1. Start/end grip centre moved to the same-side shoulder front at clavicle height: x -0.188 (= right shoulder joint x), y 0.9255
//     (front clavicle line; sternal notch top y 0.962), z on the bar sphere (0.249). Lowered 34 mm and moved 120 mm toward the right
//     shoulder vs lfx1.
//  2. Pivot and bar length are lfx1's (pivot [-0.04, 0, 1.9477], grip-to-pivot-top 1.91451 m, read from lfx1 _debug), so the start grip
//     is placed on the same sphere and the lockout (q = 1: wrist, hand frame, pole, bar) is identical to lfx1; nothing re-solved.
//  3. Start palm hint N0 and elbow pole re-fitted (sandbox b5v/saved/opt5v.py: wrist ext <= 25 / dev <= 20 deg, cap >= 115 mm and bar
//     >= 75 mm from the head mesh, start elbow below the shoulder); the press path still slerps the bar direction start -> lockout.
// Offline model (sim5v.py, f0 head/torso mesh): cap-to-head 114.6 mm at start/end, bar-to-head >= 106.8 mm all along the press, wrist
// ext -16.6..9.3 / dev -5.6..20.4 deg, start elbow 216 mm below the shoulder.
// Sandbox audit (audit-cf2 install, --crotchfix r2, stride 10; cap = finite cap cylinder vs head-region mesh, head incl. neck): bar cap
// to head 114.6 mm at start/end (lfx1 26.4), bar to head >= 114.6 mm over the clip (lfx1 39.7 radial / 26.4 cap); right wrist ext
// -16.6..7.6 / dev -5.6..20.5 deg (f0 -16.6 / 17.4); fist on the bar -0.5..-0.2 mm, thumb 123 vertices, bar axis on the fist axis
// (offset <= 0.01 mm, angle <= 0.55 deg), grip point rigid in the hand bone; sleeve end 18-19 mm past the hand; start/end elbow 216 mm
// below the shoulder (lockout +166 and f50-70 identical to lfx1); bar >= 61.6 mm from the torso, >= 76.3 mm from the upper arm; left hand
// on thigh 19.9 mm unchanged; analyze: only the old S2 knee-inside-foot (TRIAGE false positive).
import lfx1, { _debug as L1 } from './deltoids-C-lfx1.js';
const v = { add: (a, b, k = 1) => a.map((x, i) => x + k * b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(...a), unit: a => { const n = Math.hypot(...a); return a.map(x => x / n); } };
const r4 = a => a.map(x => +x.toFixed(5));
// grip frame exactly as lfx1 (axis = hand bone +Z, centre = hub baked grip centre)
const gL = v.unit([0.17786, -0.02763, 0.98366]), cL = [0.09215, 0.03569, -0.01669];
const frameFor = (d, n0) => {
  const e1 = v.unit(v.sub([0, 1, 0], gL.map(x => x * gL[1]))), e2 = v.cross(gL, e1);
  const w1 = v.unit(v.sub(n0, d.map(x => x * v.dot(n0, d)))), w2 = v.cross(d, w1);
  const R = x => { const a = v.dot(x, gL), b = v.dot(x, e1), c = v.dot(x, e2); return [0, 1, 2].map(i => a * d[i] + b * w1[i] + c * w2[i]); };
  return { F: R([1, 0, 0]), N: R([0, 1, 0]), S: R([0, 0, 1]), R };
};
// lockout side and bar: lfx1's (identical peak)
const PIV = L1.PIV, PIVT = v.add(PIV, [0, 0.055, 0]), LG = L1.LG, D1 = L1.D1;
const N1 = v.unit([0.9263, 0.3768, -0.9896]);                          // lfx1 lockout palm hint
// start / end rack: grip centre in front of the right shoulder at clavicle height, on the bar sphere
const GX = -0.188, GY = 0.9255;
const C0 = (() => { const dx = GX - PIVT[0], dy = GY - PIVT[1]; return [GX, GY, PIVT[2] - Math.sqrt(LG * LG - dx * dx - dy * dy)]; })();
const D0 = v.unit(v.sub(C0, PIVT));
const N0 = v.unit([0.9786, -0.1733, -0.9338]);                          // start palm hint (palm in, opt5v)
const POLE0 = [-0.4962, 0.349, 0.1129], POLE1 = lfx1.pose.deltas.press.hands.right.pole;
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
const s = structuredClone(lfx1);
s.id = 'deltoids-C-lfx2';
s.revisionOf = 'deltoids-C-lfx1';
s.timeline = { ...s.timeline, tracks: KEYS };
s.pose.base.hands.right = { ...s.pose.base.hands.right, wrist: r4(E0.w), finger: r4(E0.f.F), normal: r4(E0.f.N), pole: POLE0 };
s.pose.deltas = { ...s.pose.deltas,
  press: { ...s.pose.deltas.press, hands: { ...s.pose.deltas.press.hands, right: { wrist: r4(E1.w), finger: r4(E1.f.F), normal: r4(E1.f.N), pole: POLE1 } } },
  offX: { hands: { right: { wrist: unit(0) } } }, offY: { hands: { right: { wrist: unit(1) } } }, offZ: { hands: { right: { wrist: unit(2) } } } };
export const _debug = { LG, C0, D0, PIV, E0w: E0.w, E1w: E1.w };
export default s;
