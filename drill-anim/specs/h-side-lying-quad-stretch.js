// Supported side-lying quad stretch. The strap bridges the gap between hand and ankle.
import { build, keys, TH, SH } from './_home-armfix-r1.mjs';
import { G } from '../lib/grip.mjs';

const duration = 8;
const stretch = keys([[0, 0], [0.6, 0], [2.5, 1], [5.5, 1], [7.4, 0]], duration);
const radians = Math.PI / 180;
const hip = [-0.04759, 0.25354, -0.00453];
const flex = 5 * radians;
const knee = [hip[0] - TH * Math.cos(flex), hip[1], hip[2] + TH * Math.sin(flex)];
const lowerAngle = t => (5 - 108 - 26 * stretch(t)) * radians;
const ankle = t => [knee[0] - SH * Math.cos(lowerAngle(t)), knee[1], knee[2] + SH * Math.sin(lowerAngle(t))];
const wrist = t => { const a = ankle(t); return [a[0] + 0.45, a[1] + 0.08, a[2] + 0.11]; };
const footEnd = z => ({ bone: 'rightFoot', offset: [z, -0.021, 0.08] });
const grip = { bone: 'rightHand', offset: G.right.c };
const gripExit = { bone: 'rightHand', offset: [G.right.c[0], G.right.c[1], -0.058] };
const strap = (from, to) => ({ type: 'band', from, to, r: 0.009, sag: 0, colour: '#386275' });
const animation = build(duration, {
  pelvis: [0, 0.172, 0], hips: { up: [1, 0, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 15]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0.50, 0.062, 0.30],
      finger: [0.80, 0, 0.60], normal: [0, -1, 0], pole: [0.27, 0.055, 0.25] },
    right: { mode: 'free', frame: 'world', wrist, finger: [-0.85, -0.22, -0.48],
      normal: [0.30, -0.95, -0.11], pole: [0.17, 0.42, -0.46] },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [0.105, 0.36, -0.11],
      rot: [[[0, 1, 0], -26]], pole: [-0.32, 0.072, 0.24] },
    right: { mode: 'free', frame: 'world', ankle, pole: knee,
      rot: [[[0, 0, 1], -90], [[0, 1, 0], t => lowerAngle(t) / radians]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch });

export default {
  id: 'h-side-lying-quad-stretch', name: '侧卧拉带大腿前侧拉伸', nameEn: 'Side-Lying Quad Stretch with Strap',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', dumbbell: false, cx: G.right.c[0], cy: G.right.c[1],
    r: 0.016, thumbXs: -0.06, thumbLift: 0.006 } },
  timeline: { duration, tracks: animation.tracks }, pose: { base: animation.base, deltas: animation.deltas },
  highlight: { groups: ['quadriceps'], side: 'right', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.14, 0.92, -0.78], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1, drift: 0, at: 4 },
  props: [
    { type: 'mat', at: [0, 0, 0], size: [1.85, 1.02, 0.006] },
    { type: 'mat', at: [0.64, 0.208, -0.02], size: [0.25, 0.24, 0.208] },
    { type: 'gripHand', side: 'right' },
    strap(grip, gripExit), strap(gripExit, footEnd(0.04)), strap(gripExit, footEnd(-0.04)),
    strap(footEnd(0.04), footEnd(-0.04)),
  ],
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 }, stillAt: 4, keyFrames: [0, 1.55, 4, 6.45],
  qa: { pins: [], allowContact: ['thighL|thighR', 'kneeL|kneeR'] },
};
