// h-db-chair-supported-row 扶椅单臂哑铃划船 · antigravity/fitness-b11-anti
// Staggered stance facing chair backrest; left palm rests flat on top of backrest, back flat (~54 deg hinge).
// Right hand holds dumbbell (V5 native grip1, neutral grip); straight bottom hang (elbow >= 172 deg) pulls smoothly up to lower ribs, pauses, and lowers (6.5 s / 195 f, 0.50 s static neutral head/tail).
// Unilateral right-arm clip (App mirrors for left side, consistent with h-db-single-leg-rdl & h-db-row, since props are untouched and v5.grip wraps one hand statically).
import { build, r4, REST, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, bodyX, add, mul, nrm } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.5;
const LEAN = 54.0;
const PEL = [0, 0.855, -0.10];
const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], LEAN]] };

function rowP(t) {
  if (t < 0.50) return 0;
  if (t < 2.25) return ez((t - 0.50) / 1.75);
  if (t < 3.05) return 1;
  if (t < 5.35) return 1 - ez((t - 3.05) / 2.30);
  return 0;
}

// World right shoulder position (fixed flat-back trunk)
const SR = bodyX(PEL, HIPS, []).shoulder('right');

// Right rowing arm in world space:
// q=0 -> hangs straight down (elbow ~174.5 deg >= 172 deg); q=1 -> elbow drives up & back beside lower ribs (~95 deg), forearm stays nearly vertical
const rowArm = t => {
  const q = rowP(t);
  const thU = (2 - 88 * q) * DEG; // upper arm angle from straight down (-Y) toward -Z (back)
  const outU = -0.08 - 0.14 * q;  // proven natural lateral elbow track (v5PinchR >= 0.815 mid, 0.830 top)
  const u = nrm([outU, -Math.cos(thU), Math.sin(thU)]);
  const thF = (6 - 10 * q) * DEG; // forearm nearly vertical throughout (elbow ~176 deg bottom -> ~99 deg top)
  const f = nrm([-0.05 - 0.04 * q, -Math.cos(thF), Math.sin(thF)]);
  const E = add(SR, mul(u, UA));
  const W = add(E, mul(f, FA));
  // neutral grip with natural slight supination into elbow hinge plane (v5PinchR >= 0.815 across full cycle)
  const normal = r4(nrm([0.92, 0.20 * q, 0.32 * q]));
  const pole = add(E, [-0.24, 0.12 + 0.18 * q, -0.32]);
  return { wrist: r4(W), finger: r4(f), normal, poleUp: r4(pole) };
};

// Chair placed ahead: at [0.12, 0, 0.954], depth 0.42 -> backrest at z = 0.744, height 0.45 + back 0.48 = 0.93 (left elbow ~168 deg, v5PinchL >= 0.83, 0 clamp)
const P = build(DUR, {
  pelvis: PEL,
  hips: HIPS,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: 0,
      palmAt: [0.16, 0.93, 0.744],
      finger: [0, 0, 1],
      normal: [0, -1, 0],
      poleUp: [0.22, 0.65, 0.50],
    },
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => rowArm(t).wrist,
      finger: t => rowArm(t).finger,
      normal: t => rowArm(t).normal,
      poleUp: t => rowArm(t).poleUp,
    },
  },
  feet: {
    left: { mode: 'floor', at: [0.14, 0.14], heading: 6, pitch: 0, poleLow: [0.18, 0.50, 0.95] },
    right: { mode: 'floor', at: [-0.15, -0.34], heading: -4, pitch: 0, poleLow: [-0.20, 0.50, 0.50] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { row: rowP });

export default {
  id: 'h-db-chair-supported-row',
  name: '扶椅单臂哑铃划船',
  nameEn: 'Chair-Back Supported Single-Arm Dumbbell Row',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 }, scapulaShift: true, groundShadow: false },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'scapular'], side: 'right', pulseTrack: 'row', pulseBase: 0.3 },
  camera: {
    dir: [-0.95, 0.24, 0.36],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'rightElbow', 'leftKnee', 'rightKnee'],
    pad: 0.15, k: 0.90, drift: 0, at: 2.65, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 530 },
  stillAt: 2.65,
  props: [
    { type: 'chair', at: [0.12, 0, 0.954], yaw: 0, height: 0.45, width: 0.44, depth: 0.42, back: 0.48 },
    { type: 'dumbbell', length: 0.28, plate: 0.042, attach: 'rightHand', offset: [-0.09564, -0.02992, 0.0205], rot: [[[0, 1, 0], -90]] },
  ],
  keyFrames: [0, 1.35, 2.65, 6.4667],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 172, when: 'params.row<0.01' }],
    allowContact: [],
  },
};
