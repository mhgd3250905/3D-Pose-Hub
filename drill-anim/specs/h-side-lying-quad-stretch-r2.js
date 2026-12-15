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
const wrist = t => { const a = ankle(t); return [a[0] + 0.431 - 0.008 * stretch(t), a[1] + 0.112, a[2] + 0.055]; };
// Route the strap around the ankle, just above the shoe collar.
const loop = [[-43,-18],[-37,13],[-22,26],[0,31],[24,29],[39,13],[44,-18]]
  .map(([x,z]) => ({ bone: 'rightFoot', offset: [x / 1000, 0.055, z / 1000] }));
const grip = { bone: 'rightHand', offset: G.right.c };
const gripExit = { bone: 'rightHand', offset: [G.right.c[0], G.right.c[1], -0.058] };
const strap = (from, to) => ({ type: 'band', from, to, r: 0.009, sag: 0, colour: '#386275' });
const animation = build(duration, {
  pelvis: [0, 0.172, 0], hips: { up: [1, 0, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 15]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0.50, 0.026, 0.30],
      finger: [0.80, 0, 0.60], elbowTwist: -13, normal: [0, 1, 0], pole: [0.27, 0.054, 0.25] },
    right: { mode: 'free', frame: 'world', wrist, elbowTwist: t => 8 + 12 * stretch(t), finger: t => [-0.92 + 0.14 * stretch(t), -0.38 - 0.20 * stretch(t), -0.12 + 0.36 * stretch(t)],
      normal: t => [0.38 + 0.20 * stretch(t), -0.92 + 0.14 * stretch(t), -0.11], pole: [0.17, 0.42, -0.46] },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: [-0.562, 0.067, -0.366],
      rot: [[[0, 0, 1], -90], [[0, 1, 0], -75]], pole: [-0.456, 0.069, 0.031] },
    right: { mode: 'free', frame: 'world', ankle, pole: knee,
      rot: [[[0, 0, 1], -90], [[0, 1, 0], t => lowerAngle(t) / radians]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch });

const s = {
  revisionOf:'h-side-lying-quad-stretch',alignBendPlanes:true, name: '侧卧拉带大腿前侧拉伸', nameEn: 'Side-Lying Quad Stretch with Strap',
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
    strap(grip, gripExit), strap(gripExit, loop[0]), strap(gripExit, loop.at(-1)),
    ...loop.slice(1).map((point, i) => strap(loop[i], point)),
  ],
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 }, stillAt: 4, keyFrames: [0, 1.55, 4, 6.45],
  qa: { pins: [], allowContact: ['thighL|thighR', 'kneeL|kneeR'] },
};
s.id='h-side-lying-quad-stretch-r2';
export default s;
