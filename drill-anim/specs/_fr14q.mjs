// _fr14q.mjs · fitness-r14 (qua, 2026-12-06, branch qua/fitness-r14): shared closed-form pieces for the r14 batch.
// Pure math on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs). armTo / kneeDeg are copies of the
// fitness-b12 (qua/fitness-b12-hark) _fb12h.mjs helpers, which are not on this base.
// Frame: +Z front, +X = body left, floor y = 0.
import { REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, rotV } from './_fb3h-body.mjs';

export const D2R = Math.PI / 180;
export const ANK_Y = 0.084;
export const legLen = k => Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(k * D2R));
export const kneeDeg = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
// pelvis (x, y) at depth z so that hip(s) of `hips` reaches ankle As with knee kS and the other hip reaches Ao with knee kO (2-D Newton on distances)
export function pelvisTwoLegs(hips, AR, AL, kR, kL, z, x0 = 0, y0 = 0.7) {
  const LR = legLen(kR), LL = legLen(kL);
  const f = (x, y) => { const B = bodyX([x, y, z], hips); return [len(sub(B.hip('right'), AR)) - LR, len(sub(B.hip('left'), AL)) - LL]; };
  let x = x0, y = y0;
  for (let i = 0; i < 40; i++) {
    const f0 = f(x, y), e = 1e-6, fx = f(x + e, y), fy = f(x, y + e);
    const a = (fx[0] - f0[0]) / e, b = (fy[0] - f0[0]) / e, c = (fx[1] - f0[1]) / e, d = (fy[1] - f0[1]) / e, det = a * d - b * c;
    const dx = (d * f0[0] - b * f0[1]) / det, dy = (-c * f0[0] + a * f0[1]) / det; x -= dx; y -= dy;
    if (Math.abs(dx) + Math.abs(dy) < 1e-10) break;
  }
  return [x, y, z];
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// arm reaching wrist W (chest coords) with the elbow toward `pole` (chest coords), palm normal toward `palm`
export function armTo(s, W, pole, palm, S = REST.shoulder(s)) {
  const E = midJoint(S, W, UA, FA, pole), F = nrm(sub(W, E));
  const n = nrm(sub(palm, mul(F, dot(palm, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const ua = sub(E, S), elbow = 180 - Math.acos(Math.max(-1, Math.min(1, dot(nrm(ua), F)))) / D2R;
  return { E, F, n, W, pole, elbow, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
export const handOf = (s, f, extra = {}) => ({ mode: 'free', frame: 'chest', relax: 0,
  wrist: t => r4(f(t).W), finger: t => r4(f(t).finger), normal: t => r4(f(t).normal), poleUp: t => r4(f(t).pole), ...extra });
export { REST, TH, SH, UA, FA, sg, r4, add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, rotV };
