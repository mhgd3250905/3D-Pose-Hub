// h-side-plank-leg-lift 侧平板上腿外展 · antigravity/fitness-b11-anti
// Forearm side plank on left side (elbow directly under shoulder, forearm flat on mat, palm down).
// Both legs straight (knee >= 172 deg) stacked in line with trunk; top (right) leg abducts smoothly ~40 cm upward, pauses, and lowers back (6.5 s / 195 f, 0.50 s static neutral head/tail).
import { build, r4, REST, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, reach } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.5;
const TH0 = 18.2; // initial body incline (deg); solver refines h0, px, py
const EY = 0.048, WY = 0.031, EZ = -0.014, FAL = 0.228;
const ANK_Y = 0.086;
const AX = 0.055; // stacked ankle offset (+X_rest = body left = bottom, -X_rest = body right = top)

function liftP(t) {
  if (t < 0.50) return 0;
  if (t < 2.20) return ez((t - 0.50) / 1.70);
  if (t < 3.00) return 1;
  if (t < 5.20) return 1 - ez((t - 3.00) / 2.20);
  return 0;
}

const R_LEG = reach(TH, SH, 175.0);
const R_ARM = reach(UA, FA, 174.5);
const HL = REST.hip('left'), HR = REST.hip('right');
const ANK_L = r4([AX, HL[1] - R_LEG, HL[2]]);

// Top (right) leg abducts upward (-X_rest = world +Y) by 31 deg (~40.5 cm vertical lift), exact R_LEG radius from HR so knee stays >= 175 deg
const abdDeg = t => 31.0 * liftP(t);
const topAnkleAt = t => {
  const a = abdDeg(t) * DEG;
  const dx0 = -AX - HR[0];
  const dy0 = -Math.sqrt(R_LEG * R_LEG - dx0 * dx0);
  // rotate [dx0, dy0] by -a around +Z_rest (toward -X_rest = world +Y) preserving exact length R_LEG
  const ca = Math.cos(a), sa = Math.sin(a);
  const rx = dx0 * ca + dy0 * sa;
  const ry = -dx0 * sa + dy0 * ca;
  return r4([HR[0] + rx, HR[1] + ry, HR[2]]);
};

// Top (right) arm reaches straight up toward world +Y (in chest REST frame: [-cos(TH0), sin(TH0), 0])
const c = Math.cos(TH0 * DEG), s = Math.sin(TH0 * DEG);
const UPR = [-c, s, 0];
const SHR = REST.shoulder('right');
const wristR = r4(SHR.map((v, i) => v + UPR[i] * R_ARM));

const P = build(DUR, {
  pelvis: [-0.506, 0.341, 0],
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], TH0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0, WY, EZ + FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0, -0.6, -0.4] },
    right: { mode: 'free', frame: 'chest', wrist: wristR, finger: r4(UPR), normal: [0, 0, 1], poleUp: [-0.5, 1.1, -0.4] },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: ANK_L, poleLow: [0.07, 0.5, 0.5], rot: [] },
    right: {
      mode: 'free', frame: 'hips',
      ankle: topAnkleAt,
      poleLow: [-0.12, 0.5, 0.5],
      rot: [[[0, 0, 1], t => -abdDeg(t)]],
    },
  },
  constraints: [
    { type: 'mid', limb: 'leftArm', at: [0, EY, EZ], weight: 1 },
    { type: 'point', frame: 'hips', at: ANK_L, axis: [0, 1, 0], value: ANK_Y, weight: 1 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.01, py: 0.01, h0: 0.001 }, iters: 60 },
}, { lift: liftP });

export default {
  id: 'h-side-plank-leg-lift',
  name: '侧平板上腿外展',
  nameEn: 'Forearm Side Plank Leg Lift',
  modelProfile: 'training-human-v2plus-hands-native',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true, groundShadow: false },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'glute-med'], side: 'both', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: {
    dir: [0.16, 0.14, 1.0],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'],
    pad: 0.14, k: 0.92, drift: 0, at: 2.6, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 2.6,
  props: [{ type: 'mat', at: [-0.45, 0, 0.05], size: [1.90, 0.70, 0.006] }],
  keyFrames: [0, 1.35, 2.6, 6.4667],
  qa: {
    pins: [{ c: 'handL', when: 'always' }],
    jointPins: [{ j: 'leftElbow' }, { j: 'leftAnkle' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};
