// h-towel-short-arc-quad 仰卧垫毛巾短弧伸膝 (Towel Short-Arc Quad), right leg · fitness-r14 (2026-12-06, sandbox draft, Hark r14w).
// Supine base from h-supine-active-hamstring-stretch (head +X, belly up, body left = +Z): the left knee is bent with the left foot
// flat on the mat; the arms rest long at the sides (palms down, h-supine-active-straight-leg-raise). A rolled towel (no towel-roll
// prop in the props library: the 'foamRoller' prop at towel size and colour, as in h-side-lying-neck-lift) lies across the mat under
// the right knee. The right thigh rests on the roll and never moves (fixed thigh angle CAL.TA); the heel rests on the mat with the
// knee bent CAL.F0. One rep 6 s: rest 0.5 s, the shin lifts until the knee is straight (flex CAL.F1) 0.5-1.5 s, hold 3 s to 4.5 s,
// slowly lower until the heel is back on the mat 4.5-5.7 s, rest to 6 s. Closed form, no solver; first and last frame identical.
import { build, keys, TH, SH } from './_home-armfix-r1.mjs';

export const CAL = { PY: 0.117, TA: 9.6, F0: 28.8, F1: 3.5, ROLL_R: 0.06, ROLL_L: 0.24, ROLL_DX: 0.02, ROLL_Z: -0.10,
  FLX: -0.50, FLZ: 0.12, MAT: 0.006 };
const duration = 6;
const lift = keys([[0, 0], [0.5, 0], [1.5, 1], [4.5, 1], [5.7, 0]], duration);
const R = Math.PI / 180;
const hip = [-0.04759, CAL.PY - 0.00453, -0.08154];
const knee = [hip[0] - TH * Math.cos(CAL.TA * R), hip[1] + TH * Math.sin(CAL.TA * R), hip[2]];
const shinDeg = t => CAL.TA - (CAL.F0 + (CAL.F1 - CAL.F0) * lift(t));
const ankle = t => [knee[0] - SH * Math.cos(shinDeg(t) * R), knee[1] + SH * Math.sin(shinDeg(t) * R), knee[2]];
const restingHand = sign => ({
  mode: 'free', frame: 'world', wrist: [-0.055, 0.032 + CAL.MAT, sign * 0.286],
  finger: [-0.98, 0, sign * 0.20], normal: [0, -1, 0], pole: [0.17, 0.036 + CAL.MAT, sign * 0.40],
});
const animation = build(duration, {
  pelvis: [0, CAL.PY, 0],
  hips: { up: [1, 0, 0], front: [0, 1, 0] },
  hands: { left: restingHand(1), right: restingHand(-1) },
  feet: {
    left: { mode: 'floor', at: [CAL.FLX, CAL.FLZ], floor: CAL.MAT, heading: -90, pole: [-0.32, 0.60, CAL.FLZ] },
    right: { mode: 'free', frame: 'world', ankle, pole: knee,
      rot: [[[0, 1, 0], 90], [[0, 0, 1], t => 90 - shinDeg(t)]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });

export const probe = { hip, knee, ankle, shinDeg, lift };
export default {
  id: 'h-towel-short-arc-quad', name: '仰卧垫毛巾短弧伸膝', nameEn: 'Towel Short-Arc Quad',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: animation.tracks }, pose: { base: animation.base, deltas: animation.deltas },
  highlight: { groups: ['quadriceps'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.17, 0.38, -1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'],
    pad: 0.14, k: 1, drift: 0, at: 3, fitTimeline: true },
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 },
  props: [
    { type: 'mat', at: [0.02, 0, 0], size: [1.85, 0.72, CAL.MAT] },
    { type: 'foamRoller', r: CAL.ROLL_R, length: CAL.ROLL_L, yaw: 90, colour: '#d9c7a3',
      at: [+(knee[0] + CAL.ROLL_DX).toFixed(4), +(CAL.MAT + CAL.ROLL_R).toFixed(4), CAL.ROLL_Z] },
  ],
  stillAt: 3, keyFrames: [0, 0.5, 1.0, 1.5, 3, 4.5, 5.1, 5.7, 6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: [] },
};
