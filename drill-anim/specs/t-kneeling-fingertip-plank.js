// t-kneeling-fingertip-plank 跪姿指尖平板 (Kneeling Fingertip Plank) · fitness-b3 (2026-12-04, sandbox draft).
// Kneeling plank (knees on the mat, knee-hip-shoulder one line, toes tucked, arms locked under the shoulders). From flat palms, press
// through the fingers and lift the WHOLE palm off the mat until only the five finger pads carry the weight (fingers spread, a slight
// bend at the knuckles, finger pads flat, thumb pad down beside the index finger), hold, then lower back to flat palms.
// Differs from t-kneeling-fist-plank (weight on the fist knuckles) and h-quadruped-palm-lift (only the heel of the palm lifts, the
// finger roots stay down; quadruped with the knees under the hips): here the palm and finger roots are all off the mat.
// Kneeling set-up and solver of t-kneeling-fist-plank (head -X, face down, body left +Z; knees pinned, arms straight, px / py / h0).
// Hand: the finger pads stay at one spot; the hand rotates about them from flat (hand bone along -X) to steep (hand bone BETA from
// vertical), the wrist follows on the hand chain; V5 finger shapes per frame (v5r2.hands) blend flat -> TIP.
// Loop 9 s, tempo 2-3-2: 1 s flat, 2 s lift, 3 s hold, 2 s lower, 1 s flat.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 9;
const KNEE = [0.826, 0.049];
const TX = 0.03, HZ = 0.19, BETA = 40, MCPF = 15, LM = 0.085, LF = 0.088;   // pads x (toward head of the wrists), hand chain (m)
export const TIP = [15, 12, -6, 10, 15, 12, -6, 3, 15, 12, -6, 6, 15, 10, -6, 13, 90, -20, -10];
export let ROLL = -0.15;
const up = keys([[0, 0], [1, 0], [3, 1], [6, 1], [8, 0]], DUR);
const D = Math.PI / 180;
const quad = (a, b, c) => t => { const u = up(t); return a * (1 - u) * (1 - 2 * u) + 4 * b * u * (1 - u) + c * u * (2 * u - 1); };
export const DY = quad(0.005, -0.011, -0.021), DX = t => 0;                                       // measured chain corrections (V5 vs this chain)
const hand = s => { const sg = s === 'left' ? 1 : -1;
  const b = t => 87 - (87 - BETA) * up(t), m = t => MCPF * up(t);              // hand-bone angle from vertical, knuckle bend
  const W = t => { const bb = b(t) * D, fb = (b(t) - m(t)) * D;               // wrist = pad point - finger - metacarpal (toward -X = head)
    return r4([TX + LF * Math.sin(fb) + LM * Math.sin(bb) + DX(t), 0.012 + LF * Math.cos(fb) + LM * Math.cos(bb) + DY(t), sg * HZ]); };
  return { mode: 'free', frame: 'world', relax: 0, wrist: W,
    finger: t => r4([-Math.sin(b(t) * D), -Math.cos(b(t) * D), sg * 0.08]), normal: t => r4([Math.cos(b(t) * D), -Math.sin(b(t) * D), ROLL * sg * (1 - up(t))]),
    poleUp: [sg * 0.4, 0.95, 0.13] }; };
const P = build(DUR, {
  pelvis: [0.42404, 0.26142, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -32.25971]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [1.201, 0.085], heading: -90, pitch: 62, pole: [0.8155, 0.04, 0.085] },
    right: { mode: 'floor', at: [1.201, -0.085], heading: -90, pitch: 62, pole: [0.8155, 0.04, -0.085] },
  },
  constraints: [
    { type: 'reach', limb: 'rightArm', angle: 178.5, weight: 20 }, { type: 'reach', limb: 'leftArm', angle: 178.5, weight: 20 },
    ...['leftKnee', 'rightKnee'].flatMap(j => [{ type: 'joint', joint: j, axis: [0, 1, 0], value: KNEE[1], weight: 20 }, { type: 'joint', joint: j, axis: [1, 0, 0], value: KNEE[0], weight: 20 }]),
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.01, py: 0.01, h0: 0.001 }, iters: 60 },
}, { up });
const shape = t => SHAPES.flat.map((x, i) => +(x + (TIP[i] - x) * up(t)).toFixed(2));
export default {
  id: 't-kneeling-fingertip-plank', name: '跪姿指尖平板', nameEn: 'Kneeling Fingertip Plank',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { groundShadow: false, headFlexDeg: -10 },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, shape), right: perFrame(DUR, shape) } },
  highlight: { groups: ['forearms', 'abs'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [-0.3, 0.22, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 4.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, height: 780, cx: 512, cy: 535 },
  stillAt: 4.5,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.5, 2.0, 4.5, 7.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'], straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }] },
};
