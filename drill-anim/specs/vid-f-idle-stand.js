// vid-f-idle-stand 站立待机循环 (video clip library r1, 2026-12-01; tools/vid-library-r1). Not a training action: a 4 s seamless idle
// loop for Breaking explainer videos (host stands between explanations). Standing tall, feet hip-width, soft knees, arms hanging
// relaxed, fingers softly curved. Motion = one slow breath (chest / shoulders rise 6 mm, pelvis 3 mm) + a gentle weight shift
// left -> right -> left (pelvis 12 mm side to side with a 1.5 deg hip drop, arms swing 2 deg with it) + a small head settle.
// Every motion term is a whole-period sine/cosine of the 4 s loop, so frame 120 == frame 0 (seamless loop).
// Frame: head +Y, front +Z, body left +X. Hands in world coordinates; feet planted (same stance as t-standing-neck-side-stretch).
import { build, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 4, PELY = 0.952, FX = 0.10, TAU = 2 * Math.PI;
const sway = t => Math.sin(TAU * t / DUR);                       // +1 = weight over the left foot
const inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;           // 0 at the loop start, 1 at mid-loop
const hang = (s, t) => { const phi = 2 + 1.2 * sg(s) * sway(t), abd = 6 + 1.5 * inhale(t);
  return { w: armWrist(s, phi, abd, 0.481), f: armDir(s, phi, abd), n: [-sg(s), 0.04, 0] }; };
const hand = s => ({ mode: 'free', frame: 'world', wrist: t => r4(hang(s, t).w), finger: t => r4(hang(s, t).f), normal: t => r4(hang(s, t).n),
  poleUp: [sg(s) * 0.5, 1.2, -0.4] });
const P = build(DUR, {
  pelvis: t => r4([0.012 * sway(t), PELY + 0.003 * inhale(t), 0.012]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2], [[0, 0, 1], t => +(1.5 * sway(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +(-1.2 * inhale(t)).toFixed(3)]] },
  shoulders: { left: t => r4([0, 0.006 * inhale(t), 0]), right: t => r4([0, 0.006 * inhale(t), 0]) },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.005], heading: 6, pole: [0.25, 0.6, 1] },
    right: { mode: 'floor', at: [-FX, 0.005], heading: -6, pole: [-0.25, 0.6, 1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { breath: inhale });
export default {
  id: 'vid-f-idle-stand', name: '站立待机循环', nameEn: 'Standing Idle Loop',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(1.5 * inhale(t) - 0.75).toFixed(2), +(-1.2 * sway(t)).toFixed(2), 0]),
    hands: { left: perFrame(DUR, () => mix({ relax: 1 })), right: perFrame(DUR, () => mix({ relax: 1 })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'breath', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 0 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1, 2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'knee.left', min: 160 }, { j: 'knee.right', min: 160 }],
    allowContact: ['thighL|thighR', 'upperArmL|torso', 'upperArmR|torso'] },
  vid: { library: 'vid-library-r1', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
