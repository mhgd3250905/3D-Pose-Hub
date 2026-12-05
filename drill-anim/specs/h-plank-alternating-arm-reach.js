// h-plank-alternating-arm-reach 直臂平板交替前伸手 · antigravity/fitness-b9-anti
// High plank (-X head, face -Y, +Z left), feet planted slightly wider for anti-rotation stability.
// Supporting elbow >= 172 deg, both knees >= 172 deg, straight plank line throughout; alternating arm reaches smoothly forward along exact shoulder-radius arc (6.0 s, f179 == f0).
import { build } from '../lib/home-anim.mjs';
import { ez, bodyX, reach, UA, FA } from './_fb4a-body.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const DEG = Math.PI / 180;

function leftReach(t) {
  if (t < 0.20) return 0;
  if (t < 1.15) return ez((t - 0.20) / 0.95);
  if (t < 1.90) return 1;
  if (t < 2.80) return 1 - ez((t - 1.90) / 0.90);
  return 0;
}

function rightReach(t) {
  if (t < 3.10) return 0;
  if (t < 4.05) return ez((t - 3.10) / 0.95);
  if (t < 4.80) return 1;
  if (t < 5.70) return 1 - ez((t - 4.80) / 0.90);
  return 0;
}

// Solved against bodyX so planted elbow ~ 173.5 deg and both knees ~ 174.5 deg with zero length-clamp warnings
const PELVIS_X = 0.435, PELVIS_Y = 0.3921, PITCH = -15.5;
const HIPS = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PITCH]] };
const X0 = bodyX([PELVIS_X, PELVIS_Y, 0], HIPS, []);
const SL0 = X0.shoulder('left'), SR0 = X0.shoulder('right');
const HZ = 0.20, ARM_R = reach(UA, FA, 174.0);
const ANG0 = Math.atan2(0.031 - SL0[1], 0.0 - SL0[0]); // exact shoulder->planted-wrist angle (~ -95.5 deg)

const reachHand = (s, wFn) => {
  const sg = s === 'left' ? 1 : -1;
  const S0 = s === 'left' ? SL0 : SR0;
  return {
    plant: { mode: 'floor', at: [0.0, sg * HZ], finger: [-1, 0], poleUp: [sg * 0.35, 0.90, -0.25] },
    free: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => {
        const u = wFn(t);
        const shiftZ = 0;
        const ang = ANG0 + (-Math.PI - ANG0) * u; // smooth circular arc from planted (-95.5 deg) to level ahead (-180 deg)
        const wx = S0[0] + ARM_R * Math.cos(ang);
        const wy = Math.max(0.032, S0[1] + ARM_R * Math.sin(ang));
        return [+wx.toFixed(5), +wy.toFixed(5), +(sg * HZ).toFixed(5)];
      },
      // Fingers point horizontally forward (-X) during lift+reach so fingertips never dip into the mat
      finger: t => {
        const u = wFn(t);
        const fy = 0.08 * Math.sin(Math.PI * u) + 0.04 * u;
        const fl = Math.hypot(1, fy);
        return [+(-1 / fl).toFixed(5), +(fy / fl).toFixed(5), 0];
      },
      normal: t => {
        const u = wFn(t);
        const ny = -(1 - u), nz = -sg * u, nl = Math.hypot(ny, nz) || 1;
        return [0, +(ny / nl).toFixed(5), +(nz / nl).toFixed(5)];
      },
      poleUp: [sg * 0.35, 0.88, -0.22],
    },
    w: t => wFn(t) > 0.001 ? 1 : 0,
  };
};

const handShapes = fn => perFrame(DUR, t => {
  const w = fn(t);
  return mix({ flat: 1 - w, rest: w });
});

const P = build(DUR, {
  pelvis: [PELVIS_X, PELVIS_Y, 0],
  hips: HIPS,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: reachHand('left', leftReach), right: reachHand('right', rightReach) },
  feet: {
    left: { mode: 'floor', at: [1.2940, 0.13], heading: -90, pitch: 66, pole: [0.85, 0.35, 0.13] },
    right: { mode: 'floor', at: [1.2940, -0.13], heading: -90, pitch: 66, pole: [0.85, 0.35, -0.13] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { reach: t => Math.max(leftReach(t), rightReach(t)) });

export default {
  id: 'h-plank-alternating-arm-reach',
  name: '直臂平板交替前伸手',
  nameEn: 'High Plank Alternating Arm Reach',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handShapes(leftReach), right: handShapes(rightReach) } },
  highlight: { groups: ['abs', 'deltoids'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  camera: { dir: [-0.45, 0.36, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 0.9, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 780, cx: 512, cy: 520 },
  stillAt: 1.5,
  props: [{ type: 'mat', at: [0.50, 0, 0], size: [1.92, 0.66, 0.006] }],
  keyFrames: [0.0, 1.5, 2.95, 4.4],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'params.reach<0.001' }, { c: 'handR', when: 'params.reach<0.001' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};
