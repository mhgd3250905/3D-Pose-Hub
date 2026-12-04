// fitness-b3 (Hark, 2026-12-04, branch qua/fitness-b3-hark): world positions of rest points under a pose descriptor, for spec
// authoring only (pure math, no browser). Mirrors drill-anim/page/engine.js body(): pelvis = P, hips = {up, front, rot} (rot in world
// axes, applied in list order after the basis), chest.waist = world-axis rotations about the posed waist point. REST = the
// training-human-v3-armfix rest joints of drill-anim/specs/_home-armfix-r1.mjs (unchanged).
import { REST, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { rot, sg } from '../lib/ss-geo.mjs';
export { REST, TH, SH, UA, FA, sg };
export const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const lerp = (a, b, s) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * s) : a + (b - a) * s;
export const clamp01 = x => Math.min(1, Math.max(0, x));
export const ez = x => (1 - Math.cos(Math.PI * clamp01(x))) / 2;               // cosine ease 0..1
export const win = (t, a, b) => ez((t - a) / (b - a));
export const bisect = (f, a, b, n = 60) => { let fa = f(a); if ((fa > 0) === (f(b) > 0)) throw Error('bisect: no sign change in [' + a + ', ' + b + ']');
  for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
export const rotV = rot;
// ss-geo restToWorld without its 0.1 mm rounding (same basis / rotation-list convention as engine basisQ / orient)
export function restToWorld(h, a) {
  const y = nrm(h.up); let z = nrm(sub(h.front, mul(y, dot(h.front, y)))); const x = nrm(cross(y, z));
  let w = add(add(mul(x, a[0]), mul(y, a[1])), mul(z, a[2]));
  for (const [ax, d] of h.rot || []) w = rot(w, ax, d);
  return w;
}
export function bodyX(P, hips, waist = []) {
  const low = src => add(P, restToWorld(hips, sub(src, REST.pelvis)));
  const W = low(REST.waist);
  const up = src => { let d = restToWorld(hips, sub(src, REST.waist)); for (const [ax, deg] of waist) d = rot(d, ax, deg); return add(W, d); };
  const dirUp = v => { let d = restToWorld(hips, v); for (const [ax, deg] of waist) d = rot(d, ax, deg); return d; };
  return { low, up, W, dirUp, hip: s => low(REST.hip(s)), shoulder: s => up(REST.shoulder(s)) };
}
// two-bone IK elbow / knee: root S, end W, bone lengths a, b, pole point
export function midJoint(S, W, a, b, pole) {
  const u = sub(W, S), d = Math.min(len(u), a + b - 1e-6), un = nrm(u);
  const ap = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - ap * ap));
  let n = sub(pole, S); n = nrm(sub(n, mul(un, dot(n, un))));
  return add(add(S, mul(un, ap)), mul(n, h));
}
export const reach = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
// quaternions [x, y, z, w]: from a world rotation list (applied in list order), slerp, and back to one [axis, deg]
export const qAxis = (ax, deg) => { const a = nrm(ax), h = deg * Math.PI / 360, s = Math.sin(h); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(h)]; };
export const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qList = list => list.reduce((q, [ax, d]) => qMul(qAxis(ax, d), q), [0, 0, 0, 1]);
export const qSlerp = (a, b, s) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(x => -x); d = -d; }
  if (d > 0.9995) { const q = a.map((x, i) => x + (b[i] - x) * s); const l = Math.hypot(...q); return q.map(x => x / l); }
  const w = Math.acos(d), k = Math.sin(w); return a.map((x, i) => x * Math.sin((1 - s) * w) / k + b[i] * Math.sin(s * w) / k); };
export const qToAxisDeg = q => { if (q[3] < 0) q = q.map(x => -x); const s = Math.hypot(q[0], q[1], q[2]); if (s < 1e-9) return [[1, 0, 0], 0];
  return [[q[0] / s, q[1] / s, q[2] / s], 2 * Math.atan2(s, q[3]) * 180 / Math.PI]; };
export const qRot = (q, v) => { const p = qMul(qMul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]); return [p[0], p[1], p[2]]; };
export const slerpV = (a, b, s) => { a = nrm(a); b = nrm(b); const c = Math.min(1, Math.max(-1, dot(a, b))), w = Math.acos(c);
  if (w < 1e-6) return a; const k = Math.sin(w); return nrm(add(mul(a, Math.sin((1 - s) * w) / k), mul(b, Math.sin(s * w) / k))); };
