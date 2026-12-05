// h-elbow-lever-prep 肘杠杆预备（双肘顶腹） · antigravity/fitness-r14-anti
// Elbow Lever Prep: prone-facing-down frame (head -> -X, front -> -Y, body left -> +Z).
// Palms planted firmly on mat with fingers turned outward (~78 deg), vertical forearms, elbows tucked squarely under
// lower abdomen / front hip pockets (~110..118 deg). Starts crouched with toes lightly touching mat -> leans forward
// onto elbows to hover bent legs/toes ~12-15 cm off mat (hold 2.7 s) -> settles toes cleanly back to mat (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { ez, lerp, sg } from './_fb4a-body.mjs';

const DUR = 6.0;
const WX = -0.02;
const WZ = 0.125;

// 0.35 s crouched prep -> 1.30 s lean forward & lift toes -> 2.70 s balance hold -> 1.30 s settle back -> 0.35 s settled
function leverAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.65) return ez((t - 0.35) / 1.30);
  if (t < 4.35) return 1;
  if (t < 5.65) return 1 - ez((t - 4.35) / 1.30);
  return 0;
}

const leverHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WX, sy * WZ],
    // Fingers turned ~57 deg outward (classic elbow-lever hand turnout, eliminates wrist over-twist)
    finger: [-0.55, sy * 0.84],
    pole: [WX + 0.35, 0.26, sy * 0.11],
  };
};

// Bent-knee tucked legs behind pelvis: u=0 toes lightly touch mat (~1-2 mm, knees cleanly above mat),
// u=1 knees & plantarflexed toes hover cleanly ~15-20 cm off mat inside mat width
const leverFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    ankle: t => {
      const u = leverAt(t);
      return [
        +lerp(0.96, 0.92, u).toFixed(4),
        +lerp(0.242, 0.385, u).toFixed(4),
        +(sy * 0.130).toFixed(4),
      ];
    },
    // u=0 tucked toes touching mat (72 deg); u=1 plantarflexed toes pointing cleanly backward (145 deg)
    rot: [[[0, 1, 0], -90], [[0, 0, 1], t => +lerp(72, 145, leverAt(t)).toFixed(2)]],
    pole: t => {
      const u = leverAt(t);
      return [
        +lerp(0.62, 0.58, u).toFixed(4),
        +lerp(0.16, 0.26, u).toFixed(4),
        +(sy * 0.21).toFixed(4),
      ];
    },
  };
};

const P = build(DUR, {
  pelvis: t => {
    const u = leverAt(t);
    return [+lerp(0.28, 0.21, u).toFixed(5), 0.285, 0];
  },
  hips: {
    up: [-1, 0, 0],
    front: [0, -1, 0],
    rot: [[[0, 0, 1], t => +lerp(-2, 6, leverAt(t)).toFixed(3)]],
  },
  chest: {
    waist: [[[0, 0, 1], t => +lerp(-6, -8, leverAt(t)).toFixed(3)]],
  },
  hands: { left: leverHand('left'), right: leverHand('right') },
  feet: { left: leverFoot('left'), right: leverFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { balance: leverAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headLook = perFrame(DUR, t => [+lerp(-18, -26, leverAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-elbow-lever-prep',
  name: '肘杠杆预备',
  nameEn: 'Elbow Lever Prep',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headLook, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'deltoids'], side: 'both', pulseTrack: 'balance', pulseBase: 0.4 },
  camera: { dir: [-0.55, 0.34, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.30, 0, 0], size: [2.00, 0.86, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.6, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [],
    allowContact: ['upperArmL|torso', 'upperArmR|torso', 'forearmL|torso', 'forearmR|torso', 'forearmL|thighL', 'forearmR|thighR'],
  },
};
