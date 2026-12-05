// _fb11h-raise.mjs · fitness-b11 (Hark, 2026-12-04, branch qua/fitness-b11-hark): shared closed-form pieces for the b11 raises.
// Stances: the horse stance of h-horse-stance-punch (fitness-b10, same constants: ankles +-0.33 m, toes 14 deg out, pelvis straight
// down until the knee reads 118 deg, knee pole out so the knees track over the toes); the split stance of
// h-split-stance-single-arm-band-row (floor feet), back heel up.
// Arms (rest = chest coordinates): upper arm direction a, forearm bent ELB deg toward the palm-side pit vector, palm normal = the
// wanted palm direction made perpendicular to the forearm; hand frame (finger / normal from the bind palm frame) as
// h-db-bent-over-y-raise (fitness-b9) and h-towel-overhead-side-bend (fitness-b10).
// Frame: +Z front, +X = body left, floor y = 0.
import { REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bisect, bodyX, slerpV } from './_fb3h-body.mjs';

export const D2R = Math.PI / 180;
export const HORSE = { FX: 0.33, FZ: 0.02, ANK_Y: 0.084, KNEE: 118, TOE: 14, PZ: 0.0, KPX: 1.1 };
const knee = (H, A) => { const d = len(sub(A, H)); return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R; };
export const horseHips = { up: [0, 1, 0], front: [0, 0, 1] };
export const horseAnk = s => [sg(s) * HORSE.FX, HORSE.ANK_Y, HORSE.FZ];
export const HORSE_PY = bisect(y => knee(bodyX([0, y, REST.pelvis[2] + HORSE.PZ], horseHips).hip('left'), horseAnk('left')) - HORSE.KNEE, 0.55, 0.95);
export const horsePelvis = () => r4([0, HORSE_PY, REST.pelvis[2] + HORSE.PZ]);
export const horseFoot = s => ({ mode: 'free', frame: 'world', ankle: r4(horseAnk(s)), rot: [[[0, 1, 0], sg(s) * HORSE.TOE]],
  pole: r4([sg(s) * HORSE.KPX, 0.5, 0.9]) });

const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// a: upper-arm unit direction; pit: direction the elbow bends toward; palm: wanted palm-normal direction; elb: bend deg
export function armOf(s, a, pit, palm, elb, S = REST.shoulder(s)) {
  a = nrm(a);
  const np = nrm(sub(pit, mul(a, dot(pit, a))));
  const F = nrm(add(a, mul(np, Math.tan(elb * D2R))));
  const n = nrm(sub(palm, mul(F, dot(palm, F))));
  const E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
export const handOf = (s, f, extra = {}) => ({ mode: 'free', frame: 'chest', relax: 0,
  wrist: t => r4(f(t).W), finger: t => r4(f(t).finger), normal: t => r4(f(t).normal), poleUp: t => r4(f(t).pole), ...extra });
export const GRIP = { cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export const DBZ = -0.006;
export const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -GRIP.cx : GRIP.cx, GRIP.cy, DBZ], rot: [[[0, 1, 0], -90]] });
export { slerpV, nrm, add, sub, mul, dot, cross, len };
