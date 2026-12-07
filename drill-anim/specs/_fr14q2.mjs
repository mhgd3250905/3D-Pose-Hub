// _fr14q2.mjs · fitness-r14 batch 2 (qua, 2026-12-06, branch qua/fitness-r14): shared closed-form pieces for the jumping / running
// specs (h-tuck-jump, h-butt-kicks, h-high-knees). Separate from _fr14q.mjs so the batch-1 recipe dependency hashes stay as they were.
// Frame: +Z front, +X = body left, floor y = 0. Feet use the engine 'floor' mode ({at:[x, z], lift, pitch (+ = toes down)}): the
// engine puts the lowest foot point on floor + lift, so with lift 0 the foot always touches the floor exactly; FOOT models where the
// ankle then sits so the pelvis can be placed closed form (approximate: it only moves the knee angle by a fraction of a degree).
import { REST, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, win, ez, clamp01, lerp } from './_fb3h-body.mjs';
import { D2R, legLen, armTo, handOf } from './_fr14q.mjs';

// ball of the foot relative to the ankle in the rest foot (forward BALL m, ANK_H m below the ankle); a toes-down pitch p rotates the
// foot about the ball, so the ankle rises to footH(p) and moves back by BALL - ballZ(p) (the 'at' point is moved forward by that
// much so the ball does not slide on the floor while the heel lifts)
export const FOOT = { ANK_H: 0.084, BALL: 0.14 };
export const footH = p => FOOT.ANK_H * Math.cos(p * D2R) + FOOT.BALL * Math.sin(p * D2R);
export const ballZ = p => -FOOT.ANK_H * Math.sin(p * D2R) + FOOT.BALL * Math.cos(p * D2R);
// floor-contact ankle (world) for a ball point fixed at (x, zBall) and pitch p
export const groundAnkle = (x, zBall, p) => [x, footH(p), zBall - ballZ(p)];
// pelvis for upright-ish hips {lean about world X} so that the hip of side s sits at Hs (both hips symmetric about x = 0)
export const hipsOf = (lean, yaw = 0, roll = 0) => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +lean.toFixed(3)], [[0, 0, 1], +roll.toFixed(3)], [[0, 1, 0], +yaw.toFixed(3)]] });
export function pelvisForHip(s, Hs, hips) { const B = bodyX([0, 0, 0], hips); return sub(Hs, B.hip(s)); }
// hip target over an ankle A for a knee interior angle k, with the hip dz in front of the ankle (negative = behind)
export function hipOver(A, k, dz, dx = 0) { const L = legLen(k); return [A[0] + dx, A[1] + Math.sqrt(Math.max(0, L * L - dz * dz - dx * dx)), A[2] + dz]; }
// leg shape in the world from the hip: thigh flexion `flex` (deg from straight down, + = forward) and knee flexion `kf` (180 - interior)
export function legVec(flex, kf) {
  const f = flex * D2R, g = (flex - kf) * D2R;
  return add(mul([0, -Math.cos(f), Math.sin(f)], TH), mul([0, -Math.cos(g), Math.sin(g)], SH));
}
// floor-mode foot from a world ankle target + pitch (lift = ankle height above its floor-contact height)
export const floorFoot = (s, ankleOf, pitchOf, poleOf, heading = 4) => ({
  mode: 'floor', heading: sg(s) * heading,
  at: t => { const A = ankleOf(t); return r4([A[0], A[2]]); },
  lift: t => +Math.max(0, ankleOf(t)[1] - footH(pitchOf(t))).toFixed(4),
  pitch: t => +pitchOf(t).toFixed(3),
  pole: t => r4(poleOf(t)),
});
// piecewise keys with cosine ease, explicit (no wrap): [[t, v], ...] over one period
export function pk(K, per) {
  return t => { t = ((t % per) + per) % per;
    for (let i = 0; i < K.length - 1; i++) { const [ta, va] = K[i], [tb, vb] = K[i + 1];
      if (t >= ta && t <= tb) return Array.isArray(va) ? va.map((x, j) => x + (vb[j] - x) * ez((t - ta) / ((tb - ta) || 1))) : va + (vb - va) * ez((t - ta) / ((tb - ta) || 1)); }
    return K[K.length - 1][1]; };
}
export { D2R, legLen, armTo, handOf, REST, TH, SH, UA, FA, sg, r4, add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, win, ez, clamp01, lerp };
