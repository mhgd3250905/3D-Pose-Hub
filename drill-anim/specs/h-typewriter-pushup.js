// h-typewriter-pushup 打字机俯卧撑 · antigravity/fitness-b9-anti
// Wide-grip push-up (-X head, face -Y, +Z left). Lower to bottom center -> glide laterally to bent left elbow (right arm straight) ->
// glide smoothly across bottom height to bent right elbow (left arm straight) -> return bottom center -> press cleanly up (6.0 s, f179 == f0).
import { build } from '../lib/home-anim.mjs';
import { ez } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;

// Depth in [0..1] (0 = top plank, 1 = bottom typewriter plane)
function down(t) {
  if (t < 0.20) return 0;
  if (t < 1.05) return ez((t - 0.20) / 0.85);
  if (t < 4.95) return 1;
  if (t < 5.80) return 1 - ez((t - 4.95) / 0.85);
  return 0;
}

// Lateral shift u in [-1..+1]: +1 = shifted toward LEFT hand (+Z), -1 = shifted toward RIGHT hand (-Z)
function lat(t) {
  if (t < 1.05) return 0;
  if (t < 2.00) return ez((t - 1.05) / 0.95);
  if (t < 2.35) return 1;
  if (t < 3.65) return 1 - 2 * ez((t - 2.35) / 1.30);
  if (t < 4.00) return -1;
  if (t < 4.95) return -(1 - ez((t - 4.00) / 0.95));
  return 0;
}

// Elbow angles: top=175, bottom center=112, active bent side=88, extended trailing side=172
const elbowAngle = side => t => {
  const d = down(t), u = lat(t);
  const bias = side === 'left' ? u : -u; // +1 when weight is on this arm, -1 when shifted away
  const centerAng = 112;
  const lowAng = bias >= 0 ? centerAng - 24 * bias : centerAng + 60 * (-bias);
  return +(175 - (175 - lowAng) * d).toFixed(2);
};

const wideHand = sg => ({
  mode: 'floor',
  at: [0, sg * 0.45],
  finger: [-0.56, sg * 0.83],
  pole: [0.16, 0.28, sg * 0.82],
});

const foot = sg => ({
  mode: 'floor',
  at: [1.158, sg * 0.135],
  heading: -90,
  pitch: t => +(76.0 + 10.0 * down(t)).toFixed(2),
});

const P = build(DUR, {
  pelvis: [0.44, 0.36, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -12]] },
  hands: { left: wideHand(1), right: wideHand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [
    { type: 'reach', limb: 'leftArm', angle: elbowAngle('left'), weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: elbowAngle('right'), weight: 4 },
    { type: 'reach', limb: 'leftLeg', angle: 171.0, weight: 1 },
    { type: 'reach', limb: 'rightLeg', angle: 171.0, weight: 1 },
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.19 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.19 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(-0.015 - 0.04 * down(t)).toFixed(5), weight: 0.12 },
  ],
  solve: { vars: ['px', 'py', 'pz', 'h0'], reg: { px: 0.3, py: 0.3, pz: 0.3, h0: 0.005 }, iters: 45 },
}, { down });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-typewriter-pushup',
  name: '打字机俯卧撑',
  nameEn: 'Typewriter Push-Up',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['chest', 'triceps', 'deltoids'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [-0.95, 0.72, 0.45], fit: ['head', 'leftShoulder', 'rightShoulder', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 0.9, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 760, cx: 512, cy: 520 },
  stillAt: 2.2,
  props: [{ type: 'mat', at: [0.52, 0, 0], size: [1.95, 1.24, 0.006] }],
  keyFrames: [0.0, 2.2, 3.85, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
