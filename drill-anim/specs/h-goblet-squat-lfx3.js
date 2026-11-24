// h-goblet-squat-lfx3 (legacy-fix r2 batch 2 item 2d, new hark-sk wording 2026-11-23, codex/legacy-fix-r2-b2): built on h-goblet-squat-r4.js
// (unchanged file). lfx1 / lfx2 showed the hub fixed fists with the kettlebell horns rigid in them: fist, horn and chest crowded together
// (fists 14 mm into the horn roots, hands 22 mm into the chest). New wording: the bell may move 3-4 cm off the chest; the hands cradle the
// horns, no fist (v5r2.hands, render-masters-v5r2, crotch patch r2 by its default, same V5 look).
// Change:
//  - no v5.hubGraspHands: V5 draws its own hands; v5r2.hands left / right = GRASP on every frame: MCP almost straight, PIP / DIP wrapped
//    round the far side of the horn (the horn lies under the finger roots, so any MCP flexion would push the palm pad into it), thumb
//    straight along it. Chosen offline against the horn mesh with a port of the v5r2-ext finger rig (sandbox).
//  - both wrist targets, and with them the kettlebell (rigid with the hub hands), forward (+Z, the facing direction) by FWD on every frame
//    through one constant delta track (lfxFwd).
//  - each hand turned by PHI about its own horn (the hub fist shaft: centre / axis of kettlebell-grip.mjs FROZEN, constant in the hand
//    frame), so the heel of the hand and the wrist swing down off the chest while the horn stays where it was in the hand; the bell frame
//    is built from the two fist shaft centres and axes, which this turn leaves unchanged, so the bell does not move. Done as additive
//    wrist / finger / normal tracks (drill-anim/lib/lfx-offset-r1.mjs) keyed on every 30 fps frame (linear), computed here from this
//    spec's own per-frame hand targets (engine.js sample + blend, world-frame hands).
import base from './h-goblet-squat-r4.js';
import { perFrame } from '../lib/flare2-r2.mjs';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const FWD = 0.035, D = base.timeline.duration, FPS = 30, N = Math.round(D * FPS);
export const GRASP = [6, 105, 25, 0, 6, 105, 25, 0, 6, 105, 25, 0, 6, 105, 25, 0, 0, 0, 0];
const PHI = { left: -40, right: 40 };
// fist shaft (kettlebell-grip.mjs FROZEN c / a) in the hand target frame [finger x normal, finger, normal'] (wrist origin); a oriented thumb-up
const SHAFT = { left: { c: [0.01174, 0.07242, 0.04765], a: [-0.86945, 0.49335, -0.02561] }, right: { c: [-0.01174, 0.07242, 0.04765], a: [0.86945, 0.49335, -0.02561] } };
const s1 = { ...base, timeline: { ...base.timeline, tracks: { ...base.timeline.tracks, lfxFwd: [[0, FWD, 'linear'], [D, FWD, 'linear']] } },
  pose: { ...base.pose, deltas: { ...base.pose.deltas, lfxFwd: { hands: { left: { wrist: [{}, {}, 1] }, right: { wrist: [{}, {}, 1] } } } } } };
// engine.js E.sample / blend (drill-anim/page/engine.js), world-frame hands only
const ease = { cos: u => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2, linear: u => Math.min(1, Math.max(0, u)), hold: () => 0,
  smooth: u => { u = Math.min(1, Math.max(0, u)); return u * u * u * (u * (u * 6 - 15) + 10); } };
const sample = (tl, t) => { const o = {}; for (const [k, keys] of Object.entries(tl.tracks || {})) { let v = keys[0][1];
  for (let i = 0; i < keys.length; i++) { const [ta, va] = keys[i], nx = keys[i + 1] || [tl.duration, keys[0][1]], [tb, vb] = nx;
    if (t >= ta && t < tb) { v = va + (vb - va) * (ease[nx[2] || keys[i][2] || 'cos'] || ease.cos)((t - ta) / Math.max(tb - ta, 1e-6)); break; } if (t >= tb) v = vb; } o[k] = v; } return o; };
const blend = (b0, deltas, params) => { const walk = (b, ds) => { if (typeof b === 'number') { let v = b; for (const [d, p] of ds) if (typeof d === 'number') v += p * (d - b); return v; }
  if (Array.isArray(b)) return b.map((x, i) => walk(x, ds.map(([d, p]) => [Array.isArray(d) ? d[i] : undefined, p]).filter(z => z[0] !== undefined)));
  if (b && typeof b === 'object') { const o = {}; for (const k of Object.keys(b)) o[k] = walk(b[k], ds.filter(([d]) => d && typeof d === 'object' && k in d).map(([d, p]) => [d[k], p])); return o; } return b; };
  return walk(b0, Object.entries(deltas || {}).filter(([k]) => params[k]).map(([k, d]) => [d, params[k]])); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]);
const sc = (a, k) => a.map(x => x * k), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = a => sc(a, 1 / Math.hypot(...a));
const rot = (v, k, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return add(add(sc(v, c), sc(cr(k, v), s)), sc(k, dot(k, v) * (1 - c))); };
const keys = { left: { wrist: [], finger: [], normal: [] }, right: { wrist: [], finger: [], normal: [] } };
for (let i = 0; i <= N; i++) {
  const t = i / FPS, H = blend(s1.pose.base, s1.pose.deltas, sample(s1.timeline, (i % N) / FPS)).hands;
  for (const side of ['left', 'right']) {
    const h = H[side]; if (h.frame !== 'world') throw Error('lfx3: world-frame hand expected');
    const f = un(h.finger), z = un(sub(h.normal, sc(f, dot(h.normal, f)))), x = cr(f, z), Fm = v => add(add(sc(x, v[0]), sc(f, v[1])), sc(z, v[2]));
    const c = add(h.wrist, Fm(SHAFT[side].c)), a = un(Fm(SHAFT[side].a)), ph = PHI[side];
    const w2 = add(c, rot(sub(h.wrist, c), a, ph)), f2 = rot(h.finger, a, ph), n2 = rot(h.normal, a, ph);
    keys[side].wrist.push([t, sub(w2, h.wrist)]); keys[side].finger.push([t, sub(f2, h.finger)]); keys[side].normal.push([t, sub(n2, h.normal)]);
  }
}
let s2 = s1;
for (const side of ['left', 'right']) for (const k of ['wrist', 'finger', 'normal']) s2 = addHandOffset(s2, 'lfxRot' + side[0].toUpperCase() + k[0], side, k, keys[side][k]);
export default { ...s2, id: 'h-goblet-squat-lfx3', revisionOf: base.id,
  v5r2: { fps: 30, hands: { left: perFrame(D, () => GRASP.slice()), right: perFrame(D, () => GRASP.slice()) } } };
