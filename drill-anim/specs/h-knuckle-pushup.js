// h-knuckle-pushup 拳面俯卧撑 · antigravity/fitness-b9-anti
// Full plank push-up on closed fists (index + middle knuckles on the mat, palms facing inward, thumbs forward, straight wrists via SHAPES.floorFist).
// 1 controlled rep in 6.0 s (start locked -> lower to 88 deg elbow -> hold -> press back cleanly, f179 == f0).
import { build } from '../lib/home-anim.mjs';
import { ez } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;

function down(t) {
  if (t < 0.25) return 0;
  if (t < 2.05) return ez((t - 0.25) / 1.80);
  if (t < 2.95) return 1;
  if (t < 5.35) return 1 - ez((t - 2.95) / 2.40);
  return 0;
}

const HX = 0.0, HZ = 0.20, WY = 0.157;
const FINGER = [-0.176, -0.983, 0.061];
const fist = sg => {
  const f = [FINGER[0], FINGER[1], sg * FINGER[2]], l = Math.hypot(...f);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: [HX, WY, sg * HZ],
    finger: f.map(x => +(x / l).toFixed(5)),
    normal: [0, 0, -sg],
    poleUp: [sg * 0.42, 0.92, 0.18],
  };
};

const foot = sg => ({
  mode: 'floor',
  at: t => [+(1.235 - 0.018 * down(t)).toFixed(5), sg * 0.095],
  heading: -90,
  pitch: t => +(76.0 + 13.5 * down(t)).toFixed(2),
});

const elbowTarget = t => +(177.0 - 89.0 * down(t)).toFixed(2);

const P = build(DUR, {
  pelvis: [0.435, 0.415, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -15]] },
  hands: { left: fist(1), right: fist(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [
    { type: 'reach', limb: 'leftArm', angle: elbowTarget, weight: 5 },
    { type: 'reach', limb: 'rightArm', angle: elbowTarget, weight: 5 },
    { type: 'reach', limb: 'leftLeg', angle: 177.5, weight: 4 },
    { type: 'reach', limb: 'rightLeg', angle: 177.5, weight: 4 },
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(0.015 * down(t)).toFixed(5), weight: 0.3 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 }, iters: 50 },
}, { down });

const handFist = perFrame(DUR, () => SHAPES.floorFist);

export default {
  id: 'h-knuckle-pushup',
  name: '拳面俯卧撑',
  nameEn: 'Knuckle Push-Up',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFist, right: handFist } },
  highlight: { groups: ['chest', 'triceps', 'forearms'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [-0.55, 0.34, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 760, cx: 512, cy: 520 },
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0.50, 0, 0], size: [1.93, 0.72, 0.006] }],
  keyFrames: [0.0, 1.4, 2.5, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
