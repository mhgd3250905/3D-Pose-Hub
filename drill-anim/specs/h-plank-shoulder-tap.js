// h-plank-shoulder-tap 高平板交替触肩 · antigravity/fitness-b10-anti
// High plank (-X head, -Y face, +Z left), wide foot stance (+-0.24 m), zero pelvis wobble.
// Supporting elbow >= 172 deg, both knees >= 172 deg; tapping hand smoothly touches opposite front shoulder (6.0 s, f179 == f0).
import { build } from './_home-armfix-r1.mjs';
import { ez, bodyX, reach, add, sub, mul, nrm, UA, FA } from './_fb4a-body.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';

const DUR = 6.0;

function leftTap(t) {
  if (t < 0.20) return 0;
  if (t < 1.15) return ez((t - 0.20) / 0.95);
  if (t < 1.85) return 1;
  if (t < 2.80) return 1 - ez((t - 1.85) / 0.95);
  return 0;
}

function rightTap(t) {
  if (t < 3.10) return 0;
  if (t < 4.05) return ez((t - 3.10) / 0.95);
  if (t < 4.75) return 1;
  if (t < 5.70) return 1 - ez((t - 4.75) / 0.95);
  return 0;
}

const PELVIS_X = 0.435, PELVIS_Y = 0.3921, PITCH = -15.5;
const HIPS = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PITCH]] };
const X0 = bodyX([PELVIS_X, PELVIS_Y, 0], HIPS, []);
const SL0 = X0.shoulder('left'), SR0 = X0.shoulder('right');
const HZ = 0.19;

// Opposite front deltoid tap target: in prone torso frame, anterior is -Y (slight -X toward shoulder front, clear of chest capsule)
// Hand wrist sits slightly medial/anterior-inferior to opposite shoulder joint so palm/fingertips touch outer front deltoid cleanly
const tapWrist = (side) => {
  const oppS = side === 'left' ? SR0 : SL0;
  const sgOpp = side === 'left' ? -1 : 1; // left shoulder +Z, right shoulder -Z
  return [oppS[0] + 0.032, oppS[1] - 0.090, oppS[2] - sgOpp * 0.015];
};

const tapHand = (side, uFn) => {
  const sg = side === 'left' ? 1 : -1;
  const W0 = [0.0, 0.031, sg * HZ];
  const W1 = tapWrist(side);
  // Arc drops gently anterior/down (-Y) in front of chest so forearm never clips torso capsule
  return {
    plant: { mode: 'floor', at: [0.0, sg * HZ], finger: [-1, 0], poleUp: [sg * 0.35, 0.90, -0.25] },
    free: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => {
        const u = uFn(t);
        const s = Math.sin(Math.PI * u);
        const px = W0[0] + (W1[0] - W0[0]) * u + 0.03 * s;
        const py = W0[1] + (W1[1] - W0[1]) * u - 0.08 * s;
        const pz = W0[2] + (W1[2] - W0[2]) * u + sg * 0.04 * s;
        return [+px.toFixed(5), +py.toFixed(5), +pz.toFixed(5)];
      },
      finger: t => {
        const u = uFn(t);
        const dir = nrm([-(1 - u) - 0.55 * u, 0.72 * u, -sg * 0.38 * u]);
        return dir.map(x => +x.toFixed(5));
      },
      normal: t => {
        const u = uFn(t);
        const n = nrm([0.25 * u, -(1 - u) + 0.88 * u, -sg * 0.40 * u]);
        return n.map(x => +x.toFixed(5));
      },
      poleUp: [sg * 0.45, 0.55, 0.65],
    },
    w: t => uFn(t) > 0.001 ? 1 : 0,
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
  hands: { left: tapHand('left', leftTap), right: tapHand('right', rightTap) },
  feet: {
    left: { mode: 'floor', at: [1.2793, 0.24], heading: -90, pitch: 66, pole: [0.85, 0.35, 0.24] },
    right: { mode: 'floor', at: [1.2793, -0.24], heading: -90, pitch: 66, pole: [0.85, 0.35, -0.24] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { effort: t => Math.max(leftTap(t), rightTap(t)) });

export default {
  id: 'h-plank-shoulder-tap',
  name: '高平板交替触肩',
  nameEn: 'High Plank Alternating Shoulder Tap',
  modelProfile: 'training-human-v2plus-hands-native',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true, groundShadow: false },
  v5r2: { hands: { left: handShapes(leftTap), right: handShapes(rightTap) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'deltoids'], side: 'both', pulseTrack: 'effort', pulseBase: 0.4 },
  camera: {
    dir: [-0.85, 0.42, 0.72],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 0.90, drift: 0, at: 1.5, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  props: [{ type: 'mat', at: [0.58, 0, 0], size: [1.85, 0.80, 0.006] }],
  stillAt: 1.5,
  keyFrames: [0, 1.5, 2.9667, 4.4],
  qa: {
    pins: [
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
    ],
    straight: [
      { j: 'knee.left', min: 172 },
      { j: 'knee.right', min: 172 },
    ],
    allowContact: [],
  },
};
