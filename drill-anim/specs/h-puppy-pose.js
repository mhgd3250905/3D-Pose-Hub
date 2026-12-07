// h-puppy-pose 小狗伸展式（Extended Puppy Pose） · antigravity/fitness-r14-anti
// Kneeling Extended Puppy Pose: head -> -X, front -> -Y, body left -> +Z.
// Knees planted hip-width on mat, shins & plantarflexed insteps resting flat; hips stay stacked directly above
// knees (thigh ~86..89 deg vertical, clearly distinct from Child's Pose); arms extended straight forward on mat
// (elbow ~173.5 deg >= 172 deg throughout, hands pinned 0 mm drift) as chest melts smoothly downward toward the mat
// and holds the deep shoulder/upper-back stretch before easing up (6.0 s, 180 frames, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const KNEE_X = 0.24;
const KNEE_Y = 0.0505;
const KNEE_Z = 0.115;
const ANK_Y = 0.034;
const ANK_X = +(KNEE_X + Math.sqrt(SH * SH - (KNEE_Y - ANK_Y) ** 2)).toFixed(4);
const WRIST_X = -0.592;
const WRIST_Z = 0.175;
const W_L = [WRIST_X, 0.031, WRIST_Z];
// Target shoulder-to-wrist distance 0.4838 m -> exact ~173.8 deg straight arm (passes >= 172 deg, zero reach warning)
const ARM_TARGET = 0.4838;

// 0.35 s settled entry -> 1.35 s chest melt -> 2.60 s deep hold -> 1.35 s ease up -> 0.35 s settled
function meltAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

function puppyState(t) {
  const u = meltAt(t);
  const hipPitch = lerp(20, 42, u);
  const waistPitch = lerp(-8, -16, u);
  const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], hipPitch]] };
  const waist = [[[0, 0, 1], waistPitch]];
  const b0 = bodyX([0, 0, 0], hips, waist);
  const h0 = b0.hip('left');
  const dz = KNEE_Z - h0[2];
  // Bisect hipX right above KNEE_X so straight arms remain locked at ~173.8 deg with zero hand slide
  let lo = KNEE_X - 0.08, hi = KNEE_X + 0.05;
  for (let k = 0; k < 28; k++) {
    const mid = (lo + hi) / 2;
    const dx = mid - KNEE_X;
    const hipY = KNEE_Y + Math.sqrt(TH * TH - dx * dx - dz * dz);
    const pel = [mid - h0[0], hipY - h0[1], 0];
    const S = bodyX(pel, hips, waist).shoulder('left');
    const d = Math.hypot(W_L[0] - S[0], W_L[1] - S[1], W_L[2] - S[2]);
    if (d > ARM_TARGET) hi = mid; else lo = mid;
  }
  const hipX = (lo + hi) / 2;
  const dx = hipX - KNEE_X;
  const hipY = KNEE_Y + Math.sqrt(TH * TH - dx * dx - dz * dz);
  const pel = [+(hipX - h0[0]).toFixed(5), +(hipY - h0[1]).toFixed(5), 0];
  return { pel, hipPitch: +hipPitch.toFixed(3), waistPitch: +waistPitch.toFixed(3) };
}

const puppyHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WRIST_X, sy * WRIST_Z],
    finger: [-1, 0],
    // Elbows pointing gently outward-down so straight arms stay naturally aligned with zero forearm twist
    pole: [-0.36, 0.14, sy * 0.28],
  };
};

// Knees planted hip-width on mat, shins & plantarflexed insteps resting flat (toes -> +X, soles -> +Y)
const puppyFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    ankle: [ANK_X, ANK_Y, sy * KNEE_Z],
    rot: [[[0, 1, 0], -90], [[1, 0, 0], 188]],
    pole: [KNEE_X - 0.30, -0.30, sy * KNEE_Z],
  };
};

const P = build(DUR, {
  pelvis: t => puppyState(t).pel,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => puppyState(t).hipPitch]] },
  chest: { waist: [[[0, 0, 1], t => puppyState(t).waistPitch]] },
  hands: { left: puppyHand('left'), right: puppyHand('right') },
  feet: { left: puppyFoot('left'), right: puppyFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: meltAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headMelt = perFrame(DUR, t => [+lerp(-4, -14, meltAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-puppy-pose',
  name: '小狗伸展式',
  nameEn: 'Extended Puppy Pose',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headMelt, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['lats', 'chest', 'deltoids'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.34, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.06, 0, 0], size: [1.85, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
