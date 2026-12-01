// foam roller r1 (2026-12-01): shared data for the foam-roller release specs (t-roll-*). Pure math, no browser.
// The roller is a foamRoller prop (drill-anim/page/props.js: cylinder radius R, length L, axis along X at yaw 0, centred on `at`)
// lying on the mat. A body region rests on it through a solver 'point' constraint: a skin point of that region (rest frame of the
// V5 / armfix rig, which share the rest skeleton) is held at the roller top. While a limb keeps its rest orientation relative to the
// pelvis (straight leg in line with the trunk), its skin points are rigid with the hips frame, so the constraint can use frame 'hips'.
// Rolling = the contact point slides along the body (d below the hip joint) while the roller stays on the mat.
// Surface profiles measured 2026-12-01 on coach-v3r3-wristfix.glb in its rest pose (left side; mirror x for the right).
export const MAT = 0.006, R = 0.075, L = 0.9, TOP = MAT + 2 * R;
export const HIP = [0.0815, 0.9157, 0.0037], KNEE = [0.082, 0.506, 0.0049];
// thigh rings every 4 cm below the hip joint: [d, y, xc, zc, frontZ, backZ, lateralX, medialX] (medial at d <= 0.12 merges with the crotch)
const THIGH = [[0.04, 0.8757, 0.0816, 0.0038, 0.1064, -0.0949, 0.162, 0.0001], [0.08, 0.8357, 0.0816, 0.0039, 0.1086, -0.0804, 0.1644, 0.0001],
  [0.12, 0.7957, 0.0817, 0.0041, 0.1086, -0.0805, 0.1646, 0.0069], [0.16, 0.7557, 0.0817, 0.0042, 0.1048, -0.0771, 0.1615, 0.0085],
  [0.2, 0.7157, 0.0817, 0.0043, 0.0989, -0.0711, 0.1542, 0.0114], [0.24, 0.6757, 0.0818, 0.0044, 0.0909, -0.0627, 0.1439, 0.0146],
  [0.28, 0.6357, 0.0818, 0.0045, 0.0813, -0.0571, 0.1349, 0.0208], [0.32, 0.5957, 0.0819, 0.0046, 0.075, -0.0508, 0.1286, 0.0246],
  [0.36, 0.5557, 0.0819, 0.0048, 0.0704, -0.0455, 0.1219, 0.028], [0.4, 0.5157, 0.082, 0.0049, 0.0642, -0.0412, 0.1198, 0.0322]];
// back of the trunk on the midline: [y, backZ]
const BACK = [[0.95, -0.0975], [1, -0.0837], [1.05, -0.0677], [1.1, -0.0545], [1.15, -0.0503], [1.2, -0.0632], [1.25, -0.0782], [1.3, -0.0856], [1.35, -0.0862], [1.4, -0.0777]];
const lin = (T, x, col, key = 0) => { if (x <= T[0][key]) return T[0][col]; for (let i = 0; i < T.length - 1; i++) if (x <= T[i + 1][key]) {
  const f = (x - T[i][key]) / (T[i + 1][key] - T[i][key]); return T[i][col] + (T[i + 1][col] - T[i][col]) * f; } return T[T.length - 1][col]; };
const sgn = side => (side === 'left' ? 1 : -1);
// skin point on the thigh d metres below the hip joint, rest frame: 'front' | 'back' | 'lateral'
export function thighPoint(side, d, face) {
  const y = lin(THIGH, d, 1), xc = lin(THIGH, d, 2), zc = lin(THIGH, d, 3);
  if (face === 'front') return [sgn(side) * xc, y, lin(THIGH, d, 4)];
  if (face === 'back') return [sgn(side) * xc, y, lin(THIGH, d, 5)];
  return [sgn(side) * lin(THIGH, d, 6), y, zc];
}
// distance from the thigh bone axis to its back / front / lateral skin, d metres below the hip joint
export const thighDepth = (d, face) => face === 'front' ? lin(THIGH, d, 4) - lin(THIGH, d, 3) : face === 'back' ? lin(THIGH, d, 3) - lin(THIGH, d, 5) : lin(THIGH, d, 6) - lin(THIGH, d, 2);
// Straight legs lying across the roller (round 2 of t-roll-hamstrings, 2026-12-01). The legs slope `slope` deg below horizontal from the
// hips toward the feet (+X), the thigh rests on the roller (centre C = [rx, MAT + R]) at d below the hip joint on face `face` (the face
// toward the floor). Returns the world hip-joint target and the free-foot descriptor of each side. Leg length 0.8265 m (armfix rig
// thigh + shin), legs together (hip / ankle z = rest x, body left = -Z), ankles pointed by pf deg.
// full hip-ankle length. The hub reports 'ankle limited to the real leg length' on these frames: the target sits a few mm beyond reach
// because the solved hip lands a hair off its target, and the hub pulls it back. A 0.822 m target instead bent the knees to 168 deg and
// lifted the thighs 29 mm off the roller (round 3), so the full length is kept.
export const LEG = 0.8265;
export function legsOnRoller(rx, d, face, slope = 10, pf = 30) {
  const a = slope * Math.PI / 180, u = [Math.cos(a), -Math.sin(a)], n = [-Math.sin(a), -Math.cos(a)], k = R + thighDepth(d, face);
  const H = [rx - u[0] * d - n[0] * k, MAT + R - u[1] * d - n[1] * k];
  const foot = side => { const z = side === 'left' ? -0.0828 : 0.0828, A = [H[0] + u[0] * LEG, H[1] + u[1] * LEG, z];
    const K = [H[0] + u[0] * 0.41 - n[0] * 0.5, H[1] + u[1] * 0.41 - n[1] * 0.5, z];
    return { mode: 'free', frame: 'world', ankle: A, rot: [[[1, 0, 0], pf], [[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], -slope]], pole: K }; };
  return { hip: H, foot };
}
// Side-lying on the LEFT (frame of t-forearm-side-plank: body up -> +X, front -> +Z, body left -> down), feet toward -X: the bottom (left)
// leg slopes `slope` deg down toward the feet with the outside of the thigh on the roller (centre [rx, MAT + R]) d below the hip; the
// top (right) leg lies above it, adducted so its ankle sits GAP above the bottom ankle. Legs are placed independently of the trunk,
// whose incline the elbow prop sets (round 1 of t-roll-lateral-thigh kept the legs in line with the 16 deg trunk: feet 6 cm in the floor).
export function legsSideLying(rx, d, slope = 4, gap = 0.10, pf = 20) {
  const a = slope * Math.PI / 180, u = [-Math.cos(a), -Math.sin(a)], n = [Math.sin(a), -Math.cos(a)], k = R + thighDepth(d, 'lateral');
  const HL = [rx - u[0] * d - n[0] * k, MAT + R - u[1] * d - n[1] * k], AL = [HL[0] + u[0] * LEG, HL[1] + u[1] * LEG];
  const HR = [HL[0], HL[1] + 0.163], t = [AL[0] - HR[0], AL[1] + gap - HR[1]], tl = Math.hypot(...t), AR = [HR[0] + t[0] / tl * LEG * 0.997, HR[1] + t[1] / tl * LEG * 0.997];
  const rot = [[[1, 0, 0], pf], [[0, 0, 1], -90]];
  const foot = (A, H) => ({ mode: 'free', frame: 'world', ankle: [A[0], A[1], 0], rot, pole: [(A[0] + H[0]) / 2, (A[1] + H[1]) / 2, 0.5] });
  return { hipL: HL, left: foot(AL, HL), right: foot(AR, HR) };
}
// skin point on the back of the trunk at rest height y (midline)
export const backPoint = y => [0, y, lin(BACK, y, 1)];
export const roller = (at, yaw = 0) => ({ type: 'foamRoller', at, yaw, r: R, length: L, colour: '#3f6fd8' });
export const STATUS = { version: 'r1', series: 'foam-roller', status: 'backlog-not-in-app', reviewed: false, releaseEligible: false };
