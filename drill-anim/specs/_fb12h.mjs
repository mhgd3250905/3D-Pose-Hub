// _fb12h.mjs · fitness-b12 (Hark, 2026-12-04, branch qua/fitness-b12-hark): shared closed-form pieces for the b12 dumbbell
// lower-body actions (goblet lateral lunge, dumbbell sumo deadlift). Pure math on the training-human-v3-armfix rest
// (drill-anim/specs/_home-armfix-r1.mjs); arm helpers from drill-anim/specs/_fb11h-raise.mjs (fitness-b11), unchanged.
// Frame: +Z front, +X = body left, floor y = 0. Chest coordinates = rest coordinates (as b11).
import { REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bisect, bodyX, midJoint } from './_fb3h-body.mjs';
import { D2R } from './_fb11h-raise.mjs';

export const ANK_Y = 0.084;
export const kneeDeg = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
export const hipsOf = (hinge, yaw = 0) => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hinge], ...(yaw ? [[[0, 1, 0], yaw]] : [])] });
// pelvis height so that the leg of side s reaches ankle A with knee angle k (pelvis x, z given)
export const pelvisYFor = (x, z, hips, s, A, k, lo = 0.40, hi = 0.99) => bisect(y => kneeDeg(bodyX([x, y, z], hips).hip(s), A) - k, lo, hi);
// world-down (or any world vector) in chest (= rest) coordinates for a body hinged forward by `hinge` deg about X and the chest
// turned by `waist` deg about X on top (rotation about +X takes +Y to +Z, i.e. positive = lean forward)
export const worldToChest = (v, deg) => { const c = Math.cos(-deg * D2R), s = Math.sin(-deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };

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
export { REST, TH, SH, UA, FA, sg, r4, add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, D2R };
