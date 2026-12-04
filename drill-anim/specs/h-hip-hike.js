// h-hip-hike 单腿站凳提髋 · antigravity/fitness-b4
// Left foot stands near the outer (-X) edge of a low stool; right leg hangs free outside the edge; left hand touches a side wall lightly.
// Stance knee stays straight (~176 deg); free pelvis drops (+9 deg) -> hikes up past horizontal (-9 deg), holds 1 s, lowers (2-1-2).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
// Cycle (-1 = dropped hip +9° -> +1 = hiked hip -9°): 0.4s bottom -> 2.0s hike up -> 1.0s top hold -> 2.0s lower -> 0.6s bottom
const uOf = t => {
  if (t < 0.4 || t > 5.4) return 0;
  if (t < 2.4) return ez((t - 0.4) / 2.0);
  if (t < 3.4) return 1;
  return 1 - ez((t - 3.4) / 2.0);
};
const hikeDeg = t => 9.0 - 18.0 * uOf(t); // +9° drops right hip down; -9° hikes right hip clearly above horizontal

const STEP_H = 0.24;
const ANKLE_Y = STEP_H + 0.0842;
const STANCE_R = reach(TH, SH, 176);
const STANCE_FX = 0.05; // widened stool centered at x=0.20, width=0.52 (x in [-0.06, +0.46]), stance foot well on stool top

// Neutral standing height shifted onto STEP_H with left foot at x = STANCE_FX
const DX = STANCE_FX - REST.hip('left')[0];
const PY0 = REST.pelvis[1] + STEP_H - (REST.hip('left')[1] - (0.0842 + STANCE_R));
const P0 = [DX, PY0, 0];
const H_STANCE = add(P0, sub(REST.hip('left'), REST.pelvis));

// Pivot pelvis around the stance (left) hip joint in the frontal plane (+Z axis)
const pelAt = t => {
  const d = sub(P0, H_STANCE);
  return add(H_STANCE, rotV(d, [0, 0, 1], hikeDeg(t))).map(v => +v.toFixed(5));
};
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], hikeDeg(t)]] });
const waistAt = t => [[[0, 0, 1], -hikeDeg(t)]];
const hipsDesc = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], hikeDeg]] };
const waistDesc = [[[0, 0, 1], t => -hikeDeg(t)]]; // keep shoulders and head calm & level

// Wall on the left (+X = +0.50): left palm touches wall lightly; right hand relaxed at side
const WALL_X = 0.50;
function leftHand(t) {
  const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
  const S = X.shoulder('left');
  // Palm rests gently at x = WALL_X - 0.036 so V5 palm skin clears wall face cleanly (+1..2 mm, zero wall penetration)
  const W = [WALL_X - 0.036, S[1] - 0.14, 0.16];
  const pole = [S[0] + 0.10, S[1] - 0.22, -0.14];
  return { wrist: W.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)) };
}

const FREE_R_LEN = reach(TH, SH, 174);
const FREE_DY = Math.sqrt(FREE_R_LEN * FREE_R_LEN - 0.075 * 0.075 - 0.02 * 0.02);

const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: t => leftHand(t).wrist, finger: [0.05, 0.96, 0.26], normal: [1, 0, 0], pole: t => leftHand(t).pole },
    right: { mode: 'free', frame: 'chest', relax: 0, wrist: [-0.26, 0.92, 0.02], finger: [0.05, -0.98, 0.18], normal: [-1, 0, 0], pole: [-0.34, 1.12, -0.18] },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: [STANCE_FX, ANKLE_Y, 0], rot: [[[0, 1, 0], 4]], pole: [STANCE_FX + 0.01, ANKLE_Y + 0.42, 0.85] },
    right: {
      mode: 'free', frame: 'world',
      // Free leg shifted comfortably outward (-X ~ -0.15) clear of stool edge (-0.06) without exceeding leg reach
      ankle: t => {
        const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
        const Hr = X.hip('right');
        return [+(Hr[0] - 0.075).toFixed(5), +(Hr[1] - FREE_DY).toFixed(5), 0.02];
      },
      rot: [[[0, 1, 0], -6]],
      pole: t => {
        const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
        const Hr = X.hip('right');
        return [+(Hr[0] - 0.085).toFixed(5), +(Hr[1] - 0.40).toFixed(5), 0.80];
      },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hike: uOf });

const handPose = perFrame(DUR, () => SHAPES.relax);
const leftWallPose = perFrame(DUR, () => SHAPES.open);

export default {
  id: 'h-hip-hike',
  name: '单腿站凳提髋',
  nameEn: 'Single-Leg Stool Hip Hike',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: leftWallPose, right: handPose } },
  highlight: { groups: ['hip-abductors', 'glute-med'], side: 'left', pulseTrack: 'hike', pulseBase: 0.3 },
  camera: { dir: [0, 0.14, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 2.9, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 820, cx: 512, cy: 520 },
  stillAt: 2.9,
  props: [
    // Low widened sturdy stool (seat top at y = 0.24, x in [-0.06, +0.46])
    { type: 'chair', at: [0.20, 0, 0], yaw: 0, height: STEP_H, width: 0.52, depth: 0.38, back: 0 },
    // Side wall on body left (+X = 0.50), face pointing -X toward body
    { type: 'wall', at: [WALL_X, 0, 0], yaw: -90, size: [1.4, 2.2, 0.08] },
  ],
  keyFrames: [0.2, 1.4, 2.9, 4.4],
  qa: {
    pins: [{ c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }],
    allowContact: [],
  },
};
