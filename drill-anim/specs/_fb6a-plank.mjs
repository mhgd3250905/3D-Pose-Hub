// Shared forearm-plank start geometry for fitness-b6-anti (h-forearm-plank-rock / hip-twist / knee-tap).
// Frame (same as h-forearm-plank.js): head -> -X, chest -> -Y (down toward mat), body left -> +Z.
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, reach, bodyX } from './_fb4a-body.mjs';

export const PLANK_TH = -6.2; // collinear head-shoulder-hip-ankle straight line (~0.303 shoulder -> ~0.258 hip -> ~0.170 ankle at pitch=66°)
export const SHO_Z = Math.abs(REST.shoulder('left')[2]); // rest shoulder X = 0.1879 m -> world Z when facing down (-Y)
export const ELB_Z = 0.175;
export const WRIST_X = -0.228;
export const WRIST_Z = 0.145;
export const ANK_Y_FLOOR = 0.155; // floor mode toe-pivot ankle height at pitch=66 deg
export const FOOT_Z = 0.085;

export const PLANK_LEG = reach(TH, SH, 176.5);

export function plankRoot(th = PLANK_TH, shoShiftX = 0, rollDeg = 0) {
  const hips = {
    up: [-1, 0, 0], front: [0, -1, 0],
    rot: [[[0, 0, 1], th], ...(rollDeg ? [[[1, 0, 0], rollDeg]] : [])],
  };
  const waist = rollDeg ? [[[1, 0, 0], -rollDeg]] : [[[0, 0, 1], 0]];
  // Anchor elbow at [0, 0.050, ±ELB_Z], upper arm length UA tilted by shoShiftX forward/back
  const dy = Math.sqrt(Math.max(0.01, UA * UA - shoShiftX * shoShiftX - 0.013 * 0.013));
  const shoTarget = [shoShiftX, 0.050 + dy, REST.shoulder('left')[0]];
  const X0 = bodyX([0, 0, 0], hips, waist);
  const P = sub(shoTarget, X0.shoulder('left'));
  // Zero lateral Z offset at neutral
  const Pclean = [P[0], P[1], 0];
  const X = bodyX(Pclean, hips, waist);
  return { P: Pclean, hips, waist, X };
}

const basePlank = plankRoot(PLANK_TH, 0, 0);
const baseHipL = basePlank.X.hip('left');
export const PLANK_ANK_X = +(baseHipL[0] + Math.sqrt(PLANK_LEG * PLANK_LEG - (baseHipL[1] - ANK_Y_FLOOR) ** 2)).toFixed(4);

// Floor hands flat on mat, forearms parallel pointing -X, world elbow poles directly above/outward from [0, 0.050, ±ELB_Z]
export function plankHand(s) {
  const sx = sg(s); // +1 left (+Z), -1 right (-Z)
  return {
    mode: 'floor',
    at: [WRIST_X, sx * WRIST_Z],
    finger: [-1, -sx * 0.06],
    pole: [0.02, 0.14, sx * 0.55],
  };
}
