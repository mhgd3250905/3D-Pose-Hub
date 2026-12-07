// h-bear-bird-dog 熊式悬膝对侧伸展 · antigravity/fitness-b9-anti
// Bear plank base (+X head, -Y face, +Z right, -Z left): BOTH knees hover ~3.5 cm above the mat on tucked toes!
// Alternating: Left arm forward + Right leg straight back (Left knee stays hovering) -> Bear plank -> Right arm forward + Left leg straight back (Right knee stays hovering) -> Bear plank (6.0 s, f179 == f0).
import { build } from './_home-armfix-r1.mjs';
import { ez, bodyX } from './_fb4a-body.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const DEG = Math.PI / 180;
const TILT = 8.5, LEG = 0.824, LIFT = 3 * DEG, AR = 0.483;

function repA(t) { // Left arm + Right leg
  if (t < 0.20) return 0;
  if (t < 1.15) return ez((t - 0.20) / 0.95);
  if (t < 1.90) return 1;
  if (t < 2.80) return 1 - ez((t - 1.90) / 0.90);
  return 0;
}

function repB(t) { // Right arm + Left leg
  if (t < 3.10) return 0;
  if (t < 4.05) return ez((t - 3.10) / 0.95);
  if (t < 4.80) return 1;
  if (t < 5.70) return 1 - ez((t - 4.80) / 0.90);
  return 0;
}

// Shallow 8.5 deg tilt + PY = 0.440 puts shoulderY ~ 0.50 (arms reach mat comfortably!) and hipY ~ 0.433 (knees hover ~25-30 mm!)
const PX = -0.392, PY = 0.440;
const HIPS = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], TILT]] };
const X0 = bodyX([PX, PY, 0], HIPS, []);
const SL0 = X0.shoulder('left'), SR0 = X0.shoulder('right');
const HL0 = X0.hip('left'), HR0 = X0.hip('right');

const bearHand = (s, wFn) => {
  const sg = s === 'left' ? -1 : 1; // in +X head frame: left = -Z, right = +Z
  const S0 = s === 'left' ? SL0 : SR0;
  return {
    plant: { mode: 'floor', at: [0.0, sg * 0.19], finger: [1, 0], poleUp: [-sg * 0.24, 0.95, 0.18] },
    free: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => {
        const u = wFn(t);
        const shiftZ = 0.012 * repA(t) - 0.012 * repB(t);
        const ang = (-82 + 86 * u) * DEG; // -82 deg (~down to mat) -> +4 deg (straight ahead level in +X)
        const wx = Math.max(0.0, S0[0] + AR * Math.cos(ang));
        const wy = Math.max(0.036, S0[1] + AR * Math.sin(ang));
        return [+wx.toFixed(5), +wy.toFixed(5), +(sg * 0.19 + shiftZ * 0.3).toFixed(5)];
      },
      // Fingers always point horizontally forward (+X) so fingertips never poke down through the mat during transition
      finger: t => {
        const u = wFn(t);
        const fy = 0.08 * Math.sin(Math.PI * u) + 0.04 * u;
        const fl = Math.hypot(1, fy);
        return [+(1 / fl).toFixed(5), +(fy / fl).toFixed(5), 0];
      },
      normal: t => {
        const u = wFn(t);
        const ny = -(1 - u), nz = -sg * u, nl = Math.hypot(ny, nz) || 1;
        return [0, +(ny / nl).toFixed(5), +(nz / nl).toFixed(5)];
      },
      poleUp: [-sg * 0.35, 0.90, 0.18],
    },
    w: t => wFn(t) > 0.001 ? 1 : 0,
  };
};

// Hovering bear feet: AN0 = [-0.955, 0.239, z] gives tucked toes lightly touching mat (~1-2 mm) with knees hovering ~25-30 mm clear of mat!
const bearFoot = (s, extFn) => {
  const sg = s === 'left' ? -1 : 1;
  const H0 = s === 'left' ? HL0 : HR0;
  const z = sg * 0.085;
  const AN0 = [-0.955, 0.239, z];
  const AN1 = [H0[0] - LEG * Math.cos(LIFT), H0[1] + LEG * Math.sin(LIFT), z];
  const PO0 = [-0.22, -0.42, z];
  const PO1 = [-0.90, -0.45, z];
  return {
    mode: 'free', frame: 'world',
    ankle: t => {
      const u = extFn(t), bow = 0.04 * 4 * u * (1 - u);
      const shiftZ = 0.012 * repA(t) - 0.012 * repB(t);
      return [
        +(AN0[0] + (AN1[0] - AN0[0]) * u).toFixed(5),
        +(AN0[1] + (AN1[1] - AN0[1]) * u + bow).toFixed(5),
        +(z + (1 - u) * shiftZ * 0.3).toFixed(5),
      ];
    },
    rot: [[[1, 0, 0], t => +(62 + 30 * extFn(t)).toFixed(2)], [[0, 1, 0], 90]],
    pole: t => {
      const u = extFn(t);
      return PO0.map((v, i) => +(v + (PO1[i] - v) * u).toFixed(4));
    },
  };
};

const P = build(DUR, {
  pelvis: t => [PX, PY, +(0.012 * repA(t) - 0.012 * repB(t)).toFixed(5)],
  hips: HIPS,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: bearHand('left', repA), right: bearHand('right', repB) },
  feet: {
    left: bearFoot('left', repB),
    right: bearFoot('right', repA),
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { ext: t => Math.max(repA(t), repB(t)) });

const handShapes = fn => perFrame(DUR, t => {
  const w = fn(t);
  return mix({ flat: 1 - w, rest: w });
});

export default {
  id: 'h-bear-bird-dog',
  name: '熊式悬膝对侧伸展',
  nameEn: 'Bear Plank Bird Dog',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handShapes(repA), right: handShapes(repB) } },
  highlight: { groups: ['abs', 'glute-max', 'deltoids'], side: 'both', pulseTrack: 'ext', pulseBase: 0.3 },
  camera: { dir: [-0.25, 0.38, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftWrist', 'rightWrist'], pad: 0.14, k: 0.9, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 760, cx: 512, cy: 525 },
  stillAt: 1.5,
  props: [{ type: 'mat', at: [-0.48, 0, 0], size: [1.90, 0.64, 0.006] }],
  keyFrames: [0.0, 1.5, 2.95, 4.4],
  qa: {
    pins: [
      { c: 'handL', when: 'params.ext<0.001' },
      { c: 'handR', when: 'params.ext<0.001' },
      { c: 'footL', when: 'params.ext<0.001' },
      { c: 'footR', when: 'params.ext<0.001' },
    ],
    straight: [{ j: 'elbow.right', min: 168 }, { j: 'elbow.left', min: 168 }],
    allowContact: [],
  },
};
