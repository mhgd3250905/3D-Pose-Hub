// h-db-floor-skull-crusher 仰卧哑铃臂屈伸 · antigravity/fitness-b10-anti
// Knees-bent supine on mat (-X head, +Y up, -Z body left). Both upper arms stay vertical (90 deg to floor) throughout;
// elbows flex smoothly to lower neutral-grip dumbbells beside temples/forehead, then extend to >= 172 deg at top (6.0 s, f179 == f0).
import { build, sg, r4, REST } from './_home-armfix-r1.mjs';
import { UA, FA, DEG } from '../lib/ss-geo.mjs';
import { ez, add, sub, mul, dot, nrm, cross } from './_fb4a-body.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';

const FIST = 0.099;
const dbGrip = (side, E, f, a) => {
  f = nrm(f);
  a = nrm(sub(a, mul(f, dot(a, f))));
  return gripPose(side, add(E, mul(f, FA + FIST)), a, mul(cross(f, a), -sg(side)));
};
const DB = side => {
  const A = gripAttach(side);
  return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot };
};

const DUR = 6.0;
const E_TOP = 12.0;   // gripPose offsets palm ~30mm -> E_TOP=12 gives ~174.4 deg (>= 172 deg) with 0 length clamp
const E_BOT = 104.0;  // 180 - 104 = 76 deg flexion (dumbbells beside temples/forehead)

// q = 0 at top lockout (start/end), q = 1 at bottom forehead flexion
function phase(t) {
  if (t < 0.30) return 0;
  if (t < 2.20) return ez((t - 0.30) / 1.90);
  if (t < 2.85) return 1;
  if (t < 4.75) return 1 - ez((t - 2.85) / 1.90);
  return 0;
}

const arm = (side, t) => {
  const S = REST.shoulder(side);
  const e = (E_TOP + (E_BOT - E_TOP) * phase(t)) * DEG;
  // Upper arm stays fixed vertical in world (+Y), which is +Z in supine REST chest frame (angled slightly +4 deg out laterally for wide temple clearance)
  const outX = sg(side) * 0.05;
  const u = nrm([outX, 0, 1]);
  const E = add(S, mul(u, UA));
  // Forearm hinges purely in sagittal plane toward head (+Y in REST chest frame)
  const f = nrm([outX * 0.5, Math.sin(e), Math.cos(e)]);
  // Neutral hammer grip: thumb/handle axis lies in sagittal Y-Z plane (palms face midline), keeping plates clear of skull
  const a = [0, Math.cos(e), -Math.sin(e)];
  return { S, E, f, a };
};

const hand = side => {
  const g = t => { const A = arm(side, t); return dbGrip(side, A.E, A.f, A.a); };
  const pole = t => {
    const A = arm(side, t);
    return r4([A.S[0] + sg(side) * 0.14, A.E[1] - 0.45, A.E[2] + 0.25]);
  };
  return {
    mode: 'free', frame: 'chest', relax: 0,
    wrist: t => g(t).wrist,
    finger: t => g(t).finger,
    normal: t => g(t).normal,
    poleUp: pole,
  };
};

const P = build(DUR, {
  pelvis: [0.0, 0.112, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -3]] },
  chest: { waist: [[[0, 0, 1], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.54, -0.11], heading: 90, pitch: 0, poleLow: [0.09, 0.65, 0.8] },
    right: { mode: 'floor', at: [0.54, 0.11], heading: 90, pitch: 0, poleLow: [-0.09, 0.65, 0.8] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { press: t => 1 - phase(t) });

export default {
  id: 'h-db-floor-skull-crusher',
  name: '仰卧哑铃臂屈伸',
  nameEn: 'Dumbbell Floor Skull Crusher',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { hubGraspHands: ['left', 'right'], scapulaShift: true, groundShadow: false },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['triceps'], side: 'both', pulseTrack: 'press', pulseBase: 0.35 },
  camera: {
    dir: [0.65, 0.55, 0.85],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'],
    pad: 0.16, k: 0.88, drift: 0, at: 2.5, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  stillAt: 2.5,
  props: [
    { type: 'mat', at: [0.05, 0, 0], size: [1.85, 0.84, 0.006] },
    { type: 'gripHand', side: 'right' },
    { type: 'gripHand', side: 'left' },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'leftHand', ...DB('left') },
  ],
  keyFrames: [0, 1.4, 2.5, 5.9667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.press>0.99' }, { j: 'elbow.right', min: 172, when: 'params.press>0.99' }],
    allowContact: [],
  },
};
