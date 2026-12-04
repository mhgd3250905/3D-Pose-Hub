// h-seated-straddle-side-bend 分腿坐侧屈 · antigravity/fitness-b8-anti
// Long-seated wide straddle facing +Z. Right hand glides gently along inside of right leg while left arm arches overhead into a right side bend -> hold -> return upright (6.5 s / 195 frames, 0.50 s head/tail neutral hold straddling loop).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, reach, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.5;
const STANCE_R = reach(TH, SH, 175.5);
const HIP_Y = 0.088;
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -6]] };
const b0 = bodyX([0, 0, 0], hipsFixed, []);
const pelPos = [0, +(HIP_Y - b0.hip('left')[1]).toFixed(5), 0];
const X0 = bodyX(pelPos, hipsFixed, []);
const Hl0 = X0.hip('left');

const STRADDLE_X = 0.44, ANK_Y = 0.074;
const ANK_Z = +(Hl0[2] + Math.sqrt(STANCE_R * STANCE_R - (STRADDLE_X - Hl0[0]) ** 2 - (ANK_Y - Hl0[1]) ** 2)).toFixed(5);

function bendAt(t) {
  if (t < 0.50) return 0;
  if (t < 2.25) return ez((t - 0.50) / 1.75);
  if (t < 3.70) return 1;
  if (t < 6.00) return 1 - ez((t - 3.70) / 2.30);
  return 0;
}

function poseAt(t) {
  const u = bendAt(t);
  const wSide = 24 * u; // +Z rot tilts torso right (-X)
  const waist = [[[1, 0, 0], 4], [[0, 0, 1], +wSide.toFixed(2)]];
  const X = bodyX(pelPos, hipsFixed, waist);
  return { u, wSide, waist, X };
}

const straddleFoot = s => ({
  mode: 'free', frame: 'world',
  ankle: [sg(s) * STRADDLE_X, ANK_Y, ANK_Z],
  rot: [[[1, 0, 0], -68], [[0, 0, 1], sg(s) * -22]],
  pole: [sg(s) * 0.36, 0.72, 0.36],
});

const rightArm = {
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => {
    const u = bendAt(t);
    return [+(lerp(-0.22, -0.30, u)).toFixed(5), +(lerp(0.24, 0.22, u)).toFixed(5), +(lerp(0.22, 0.32, u)).toFixed(5)];
  },
  finger: [-0.55, -0.25, 0.80],
  normal: [-0.7, -0.7, 0],
  pole: [-0.45, 0.36, 0.14],
};

const leftArm = {
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => {
    const { u, X } = poseAt(t);
    const Hd = X.up(REST.head);
    const startW = [0.24, 0.25, 0.20];
    const peakW = [Hd[0] - 0.14, Hd[1] + 0.19, Hd[2] + 0.02];
    // Smooth outward arc midpoint to prevent arm passing through head/torso
    const arc = Math.sin(Math.PI * u);
    return [
      +(lerp(startW[0], peakW[0], u) + 0.18 * arc).toFixed(5),
      +(lerp(startW[1], peakW[1], u) + 0.14 * arc).toFixed(5),
      +(lerp(startW[2], peakW[2], u) + 0.06 * arc).toFixed(5),
    ];
  },
  finger: t => { const u = bendAt(t); return [+lerp(0.45, -0.92, u).toFixed(3), +lerp(-0.82, 0.38, u).toFixed(3), 0.12]; },
  normal: t => { const u = bendAt(t); return [0, +lerp(-0.5, -0.95, u).toFixed(3), +lerp(0.86, 0.25, u).toFixed(3)]; },
  pole: t => { const u = bendAt(t); return [+(lerp(0.52, 0.24, u)).toFixed(4), +(lerp(0.52, 0.88, u)).toFixed(4), -0.05]; },
};

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: [[[1, 0, 0], 4], [[0, 0, 1], t => +(24 * bendAt(t)).toFixed(2)]] },
  hands: { left: leftArm, right: rightArm },
  feet: { left: straddleFoot('left'), right: straddleFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: bendAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-seated-straddle-side-bend',
  name: '分腿坐侧屈',
  nameEn: 'Seated Straddle Side Bend',
  sourceBatch: 'fitness-b8-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['obliques', 'adductors'], side: 'left', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.12, 0.34, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.95, drift: 0, at: 2.85, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.85,
  props: [{ type: 'mat', at: [0, 0, 0.30], size: [1.10, 1.35, 0.006], yaw: 0 }],
  keyFrames: [0.0, 2.25, 3.55, 6.4667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
