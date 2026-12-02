// Video clip library r7 (2026-12-02, Breaking popular-science static pose No.6, one-hand handstand freeze): offline knob search for
// drill-anim/specs/vid-d-bboy-onehand.js (BO). Uses the spec's own makePose (pelvis basis, P solved so the right shoulder joint sits above the
// right wrist) and the Dempster / Winter segment model of selfcheck-r7.py on those joints (arms straight shoulder -> wrist, legs straight /
// as given, head = the rest head centroid carried by the chest, toes = ankle + 0.18 m along the shin). Solves TILT (and PITCH) by
// Newton steps so the whole-body centre of mass projects on a target point in the right-hand frame: wrist + finger * ALONG + thumb * SIDE
// (thumb axis = up x finger). The browser probe (check-freeze-v7) then measures the V5 body; CORR = [dx, dz] m added to the target
// carries the measured offset of the real hull centroid back here.
//   node tools/vid-library-r7/vid-d-bboy-onehand-design.mjs '<knob overrides json>' '<goal json {ALONG, SIDE, CORR, solve:["TILT","PITCH"]}>'
import { BO, makePose, UA, FA } from '../../drill-anim/specs/vid-d-bboy-onehand.js';
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const lerp = (a, b, t) => add(a, mul(sub(b, a), t)), nrm = a => mul(a, 1 / Math.hypot(...a));
const HEADC = [0, 1.60, 0.02], WAIST = [0, 1.08534518, 0.00450109];
export function com(K) {
  const { G } = makePose(K);
  const toW = v => add(add(mul(G.AX.left, v[0]), mul(G.AX.up, v[1])), mul(G.AX.front, v[2]));
  const headC = add(G.W0, toW(sub(HEADC, WAIST)));   // WAIST bend ignored (0 in use)
  const mh = lerp(G.LHIP, G.RHIP, 0.5), ms = lerp(G.LS, G.RS, 0.5);
  const seg = [[0.081, headC], [0.497, lerp(mh, ms, 0.5)]];
  const arm = (S, W, hand) => { const E = add(S, mul(nrm(sub(W, S)), UA)); seg.push([0.028, lerp(S, E, 0.436)], [0.016, lerp(E, W, 0.43)], [0.006, lerp(W, hand, 0.5)]); };
  arm(G.RS, G.W, add(G.W, mul(G.fin, 0.07))); arm(G.LS, G.LW, add(G.LW, mul(nrm(K.LDIR), 0.07)));
  for (const [H, Kn, A] of [[G.LHIP, G.LK, G.LA], [G.RHIP, G.RK, G.RA]]) {
    const toe = add(A, mul(nrm(sub(A, Kn)), 0.18));
    seg.push([0.1, lerp(H, Kn, 0.433)], [0.0465, lerp(Kn, A, 0.433)], [0.0145, lerp(A, toe, 0.5)]);
  }
  const M = seg.reduce((t, [m]) => t + m, 0);
  return { c: [0, 1, 2].map(k => seg.reduce((t, [m, p]) => t + m * p[k], 0) / M), G, headC };
}
const target = (K, g) => { const { G } = makePose(K); const f = G.fin;   // thumb axis = up x finger = (fz, 0, -fx)
  const thumb = [f[2], 0, -f[0]];
  return add(add(add(G.W, mul(f, g.ALONG)), mul(thumb, g.SIDE)), [g.CORR[0], 0, g.CORR[1]]); };
export function solve(K0, g) {
  let K = { ...K0 }; const vars = g.solve || ['TILT', 'PITCH'];
  for (let it = 0; it < 30; it++) {
    const err = k => { const c = com(k).c, t = target(k, g); return [c[0] - t[0], c[2] - t[2]]; };
    const e = err(K); if (Math.hypot(...e) < 1e-5) break;
    const Jc = vars.map(v => { const k2 = { ...K, [v]: K[v] + 0.1 }; const e2 = err(k2); return [(e2[0] - e[0]) / 0.1, (e2[1] - e[1]) / 0.1]; });
    if (vars.length === 1) { const j = Jc[0], i = Math.abs(j[0]) > Math.abs(j[1]) ? 0 : 1; K[vars[0]] -= e[i] / j[i]; continue; }
    const [a, c] = Jc[0], [b, d] = Jc[1], det = a * d - b * c;
    K[vars[0]] -= (d * e[0] - b * e[1]) / det; K[vars[1]] -= (-c * e[0] + a * e[1]) / det;
  }
  return K;
}
if (process.argv[1] && process.argv[1].endsWith('vid-d-bboy-onehand-design.mjs')) {
  const ov = JSON.parse(process.argv[2] || '{}'), g = { ALONG: 0.045, SIDE: 0.0, CORR: [0, 0], ...JSON.parse(process.argv[3] || '{}') };
  const K = solve({ ...BO, ...ov }, g), r = com(K), G = r.G;
  const f3 = a => a.map(x => +x.toFixed(4));
  console.log(JSON.stringify({ TILT: +K.TILT.toFixed(3), PITCH: +K.PITCH.toFixed(3), com: f3(r.c), target: f3(target(K, g)), P: f3(G.P), RS: f3(G.RS), LS: f3(G.LS), LW: f3(G.LW),
    hips: f3(lerp(G.LHIP, G.RHIP, 0.5)), LA: f3(G.LA), RA: f3(G.RA), LK: f3(G.LK), RK: f3(G.RK), headC: f3(r.headC) }));
}
