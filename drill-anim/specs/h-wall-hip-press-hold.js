// h-wall-hip-press-hold 侧墙单腿顶膝静撑（Wall Hip Press Hold / Isometric Hip Abduction Wall Press） · antigravity/fitness-r14-anti
// Stand sideways next to a wall (+X side): outer (right) leg planted straight (>= 172 deg, 0.0 mm drift),
// wall-side (left) leg bent 90 deg and lifted to hip height.
// First 1.0 s: outer left knee glides ~1 cm sideways from ~1 cm off the wall to press cleanly against the wall ->
// 4.0 s steady isometric press hold -> 1.0 s smooth release back to ~1 cm off the wall (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, front +Z (camera), body left = +X (wall side), body right = -X (standing leg side).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, add, sub, nrm } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const LEG = 0.8252; // ~173.5 deg straight standing leg (>= 172 deg, zero reach clamp)
const HIP_X = REST.hip('left')[0]; // +0.081543 m
const HIP_Y_OFF = REST.hip('left')[1] - REST.pelvis[1]; // -0.04759 m
const HIP_Z_OFF = REST.hip('left')[2] - REST.pelvis[2]; // -0.004532 m

const WALL_X = 0.2855; // vertical wall face at x = +0.2855 m (~10.4 mm off outer knee at f0 -> ~0.3 mm flush wall press at f90)
const STAND_X = -HIP_X; // right standing foot directly beneath right hip

// First 1.0 s move from ~1 cm off wall -> press against wall; 3.9 s isometric hold; 1.0 s return -> 0.1 s settled (exact f179==f0 loop!)
function pressAt(t) {
  if (t < 1.0) return ez(t / 1.0);
  if (t < 4.9) return 1;
  if (t < 5.9) return 1 - ez((t - 4.9) / 1.0);
  return 0;
}

// Pelvis stays level and steady above the straight right standing leg
const PEL = [0.0, +(ANK_Y + LEG - HIP_Y_OFF).toFixed(5), +(-HIP_Z_OFF).toFixed(5)];
const HIP_L = [HIP_X, ANK_Y + LEG, 0.0];
const SH_L = add(PEL, sub(REST.shoulder('left'), REST.pelvis));
const SH_R = add(PEL, sub(REST.shoulder('right'), REST.pelvis));

// Lifted wall-side (left) leg: exact 2-bone IK locking outer left knee to K(u) so knee glides +10 mm from ~1 cm off wall to flush wall press,
// while shin tucks slightly inward (-45 mm) so foot stays cleanly clear of the wall
function leftLegState(u) {
  const abductX = lerp(0.148, 0.158, u); // kneeL.x moves +10 mm from 0.2295 (~1 cm off wall) to 0.2395 (flush outer-knee wall press)
  const kz = Math.sqrt(Math.max(0.01, TH * TH - abductX * abductX));
  const K = [HIP_L[0] + abductX, HIP_L[1] - 0.012, kz];
  const dxA = -0.045;
  const dyA = -Math.sqrt(Math.max(0.01, SH * SH - dxA * dxA));
  const A = [K[0] + dxA, K[1] + dyA, K[2]];
  // Exact 2-bone IK pole along (K - mid(H, A)) locks leftShin onto exact K (0.0 mm error)
  const mid = [(HIP_L[0] + A[0]) * 0.5, (HIP_L[1] + A[1]) * 0.5, (HIP_L[2] + A[2]) * 0.5];
  const pDir = nrm(sub(K, mid));
  const pole = [
    +(K[0] + 0.55 * pDir[0]).toFixed(4),
    +(K[1] + 0.55 * pDir[1]).toFixed(4),
    +(K[2] + 0.55 * pDir[2]).toFixed(4),
  ];
  return { ankle: A.map(x => +x.toFixed(5)), pole };
}

// Both hands resting cleanly on front-lateral iliac crests (athletic hands-on-hips) with compact elbows clear of both waist and wall
function hipHand(side) {
  const isL = side === 'left';
  const S = isL ? SH_L : SH_R;
  const sgn = isL ? 1 : -1;
  const wrist = [+(sgn * 0.145).toFixed(5), +(PEL[1] + 0.112).toFixed(5), +(PEL[2] + 0.080).toFixed(5)];
  const finger = nrm([sgn * -0.45, -0.45, 0.77]).map(x => +x.toFixed(5));
  const nRaw = [sgn * -0.86, -0.20, -0.46];
  const dot = nRaw[0] * finger[0] + nRaw[1] * finger[1] + nRaw[2] * finger[2];
  const normal = nrm([nRaw[0] - dot * finger[0], nRaw[1] - dot * finger[1], nRaw[2] - dot * finger[2]]).map(x => +x.toFixed(5));
  // Compact elbows slightly behind (-Z) so left upperArm/forearm stay >= 40 mm clear of wall and forearms clear torso cleanly
  const pole = [
    +(S[0] + sgn * 0.025).toFixed(4),
    +((S[1] + wrist[1]) * 0.5 - 0.01).toFixed(4),
    +(S[2] - 0.28).toFixed(4),
  ];
  return { mode: 'free', frame: 'world', relax: 0, wrist, finger, normal, pole };
}

const P = build(DUR, {
  pelvis: PEL,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [] },
  chest: { waist: [] },
  hands: { left: hipHand('left'), right: hipHand('right') },
  feet: {
    // Standing (right) foot pinned flat on floor directly under right hip, straight leg (>= 172 deg)
    right: { mode: 'floor', at: [STAND_X, 0], heading: 0, pole: [STAND_X, 0.50, 0.50] },
    // Wall-side (left) leg lifted with 90 deg knee flexion, outer knee gliding ~1 cm into wall face
    left: {
      mode: 'free',
      frame: 'world',
      ankle: t => leftLegState(pressAt(t)).ankle,
      rot: [[[1, 0, 0], 10]],
      pole: t => leftLegState(pressAt(t)).pole,
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { press: pressAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headLevel = perFrame(DUR, () => [0, 0, 0]);

export default {
  id: 'h-wall-hip-press-hold',
  name: '侧墙单腿顶膝静撑',
  nameEn: 'Wall Hip Press Hold',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headLevel, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['glutes', 'abductors', 'quads'], side: 'both', pulseTrack: 'press', pulseBase: 0.35 },
  camera: { dir: [-0.68, 0.16, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.20, k: 0.85, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [
    { type: 'mat', at: [-0.08, 0, 0.05], size: [0.68, 1.35, 0.006], yaw: 0 },
    { type: 'wall', at: [WALL_X, 0, 0.05], size: [1.8, 2.2, 0.12], yaw: -90, base: '#2a2c31' },
  ],
  keyFrames: [0.0, 0.5, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }],
    allowContact: ['thighL|wall', 'shinL|wall'],
  },
};
