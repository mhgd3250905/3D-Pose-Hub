// h-table-inverted-curl 桌沿反握徒手弯举（Table Inverted Bodyweight Curl） · antigravity/fitness-r14-anti
// Reuses h-straight-leg-table-inverted-row tableProps (bar y=0.77, z=-0.02, handX=0.221, tabletop bottom y=0.758).
// Supinated (underhand / 反握) grip on table edge: palms facing toward face, 4 fingers under table edge, thumbs on top.
// Bent knees, feet planted flat on floor, exact straight diagonal line from shoulders through hips to knees (circle-circle IK).
// Upper arms stay pointing toward the table edge while ONLY elbows flex from >= 172 deg to curl the forehead toward the hands
// (forehead/face >= 5 cm clear of table edge & tabletop), hold 1.0 s, then slowly extend back. 2 reps / 8.0 s (240 frames, f239 == f0).
import { build, keys, DEG, REST, TH, SH } from './_home-armfix-r1.mjs';
import { bar, tableProps } from './h-straight-leg-table-inverted-row.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const DUR = 8.0;
const FOOT_X = 0.14;
const FOOT_Z = 0.90;
const ANK_Y = 0.084;

// Supinated (反握) grip on table edge: thumbs outward (+sign along X), palms facing down/toward supine face
const PALM_SUP = [0, 0.96, 0.28]; // negated inside gripPoseFixed -> palm normal points down (-Y) & toward head (-Z)
const sides = [['left', 1], ['right', -1]];
const grips = Object.fromEntries(sides.map(([side, sign]) => [
  side,
  { bar: [sign * bar.handX, bar.y, bar.z], axis: [sign, 0, 0], palm: PALM_SUP },
]));
const pin = side => {
  const g = grips[side];
  return gripPoseFixed(side, g.bar, g.axis, g.palm);
};

// Two 4.0 s reps: 0.30 s straight -> 1.05 s curl up -> 1.00 s peak hold -> 1.35 s slow lower -> 0.30 s straight
const curl = keys([
  [0.00, 0], [0.30, 0], [1.35, 1], [2.35, 1], [3.70, 0],
  [4.30, 0], [5.35, 1], [6.35, 1], [7.70, 0], [8.00, 0],
], DUR);

// Exact shoulderCenter trajectory: bottom (straight arms ~174.3 deg >= 172 deg, 0 reach warn) -> top (forehead curled toward hands, >= 50 mm clear of table)
const S_BOT = [0.2871, 0.052]; // [y, z] at straight-arm hang (dist to pinned wrist = 0.4842 m -> ~174.3 deg)
const S_TOP = [0.5150, 0.125]; // [y, z] at peak curl (face ~100 mm clear of bar & ~120 mm below tabletop 0.758 m)

// Exact rigid straight-line length from knee to shoulderCenter (hip angle ~ 179 deg)
const dHipToSh = REST.shoulderCenter[1] - REST.hip('left')[1]; // 0.45431 m
const dPelToSh = REST.shoulderCenter[1] - REST.pelvis[1];       // 0.40672 m
const dPelZ = REST.pelvis[2] - REST.shoulderCenter[2];          // +0.01242 m
const L_KS = TH + dHipToSh;                                     // 0.86405 m

// Circle-circle intersection in (y, z) plane: knee K at exact distance SH from ankle AND exact distance L_KS from shoulderCenter S
function bodyAt(t) {
  const q = curl(t);
  const sy = S_BOT[0] + (S_TOP[0] - S_BOT[0]) * q;
  const sz = S_BOT[1] + (S_TOP[1] - S_BOT[1]) * q;
  const dy = sy - ANK_Y, dz = sz - FOOT_Z;
  const D = Math.hypot(dy, dz);
  const a = (SH * SH - L_KS * L_KS + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, SH * SH - a * a));
  // Midpoint along ankle -> S, plus upward perpendicular (+y, +z rotated 90 deg toward +y)
  const my = ANK_Y + a * (dy / D);
  const mz = FOOT_Z + a * (dz / D);
  // Perpendicular to (dy, dz) with positive y component (since dz < 0, (-dz/D, dy/D) has +y!)
  const ky = my + h * (-dz / D);
  const kz = mz + h * (dy / D);
  // Unit vector from K to S = body 'up' (pelvis -> head)
  const uy = (sy - ky) / L_KS, uz = (sz - kz) / L_KS;
  // Body 'front' (chest facing up +Y, slightly toward +Z): perpendicular to (uy, uz) with positive y
  const fy = -uz, fz = uy;
  const py = sy - dPelToSh * uy + dPelZ * fy;
  const pz = sz - dPelToSh * uz + dPelZ * fz;
  return {
    P: [0, +py.toFixed(5), +pz.toFixed(5)],
    up: [0, +uy.toFixed(6), +uz.toFixed(6)],
    front: [0, +fy.toFixed(6), +fz.toFixed(6)],
    K: [ky, kz],
    S: [sy, sz],
  };
}

// Elbows point UP-AND-FORWARD toward the table edge / hands; static elbowTwist -75 deg keeps bent-elbow V5 twist <= 45 deg
const hand = (side, sign) => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  ...pin(side),
  pole: [sign * 0.24, 0.72, 0.42],
  elbowTwist: +(sign * -75).toFixed(1),
});

const foot = sign => ({
  mode: 'floor',
  at: [sign * FOOT_X, FOOT_Z],
  heading: 0,
  pitch: 0,
  pole: t => {
    const { K } = bodyAt(t);
    return [sign * FOOT_X, +(K[0] + 0.30).toFixed(4), +(K[1] - 0.15).toFixed(4)];
  },
});

const motion = build(DUR, {
  pelvis: t => bodyAt(t).P,
  hips: { up: t => bodyAt(t).up, front: t => bodyAt(t).front },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [],
  solve: { vars: [] },
}, { curl });

export default {
  id: 'h-table-inverted-curl',
  name: '桌沿反握徒手弯举',
  nameEn: 'Table Inverted Bodyweight Curl',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false, hubGraspHands: ['left', 'right'], headFlexDeg: 6 },
  timeline: { duration: DUR, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['biceps', 'forearms'], side: 'both', pulseTrack: 'curl', pulseBase: 0.30 },
  camera: {
    dir: [0.95, 0.14, 0.65],
    fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.20, k: 0.96, drift: 0, at: 1.80, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 920, height: 760, cx: 512, cy: 545 },
  stillAt: 1.80,
  keyFrames: [0.0, 0.85, 1.80, 7.9667],
  props: tableProps,
  qa: {
    pins: [
      { c: 'handL', when: 'always' },
      { c: 'handR', when: 'always' },
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
    ],
    straight: [
      { j: 'elbow.left', min: 172, when: 'params.curl<0.001' },
      { j: 'elbow.right', min: 172, when: 'params.curl<0.001' },
    ],
    allowContact: ['handL|bar', 'handR|bar', 'footL|floor', 'footR|floor'],
  },
};
