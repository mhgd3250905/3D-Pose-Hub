// h-chair-pose 幻椅式（Chair Pose / Utkatasana） · antigravity/fitness-r14-anti
// Upright standing -> Sit hips back into Chair Pose hold (knee ~105 deg, torso leaned forward ~34 deg long spine, straight arms overhead beside ears) -> Stand back up (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, facing +X, body left = -Z, body right = +Z.
// - Feet hip-width parallel pointing straight forward (+X, heading +90 deg), flat soles pinned (0.0 mm drift).
// - Chair hold (u = 1): hips sit back and down so knees hit ~105 deg (inside 100-110 deg) with shins inclined ~18 deg (knees stay cleanly behind toe tips);
//   torso leans forward ~34 deg (inside 30-40 deg) with a long straight neutral spine (zero lumbar rounding).
// - Straight arms sweep smoothly forward and up beside the ears collinear with the ~34 deg torso diagonal (elbow ~173.3 deg >= 172 deg, palms facing each other).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, sg, add, sub, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const FOOT_Z = 0.105; // parallel hip-width stance
const HIP_Z = REST.hip('left')[0]; // 0.081543 m
const DZ = FOOT_Z - HIP_Z;
const LEG = 0.8252; // ~173.5 deg straight leg at upright stand (>= 172 deg, zero reach clamp)
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

// Standing u = 0: hips directly over ankles (X = 0, hipY0 = ANK_Y + sqrt(LEG^2 - DZ^2))
const HIP_X0 = 0;
const HIP_Y0 = ANK_Y + Math.sqrt(LEG * LEG - DZ * DZ);

// Chair hold u = 1: knee = 105 deg (shin lean 18 deg -> kneeX = +0.129 m behind toe tips; thigh 57 deg back-up from vertical)
const SHIN_RAD = 18 * Math.PI / 180;
const THIGH_RAD = 57 * Math.PI / 180;
const KNEE_X1 = SH * Math.sin(SHIN_RAD);
const KNEE_Y1 = ANK_Y + SH * Math.cos(SHIN_RAD);
const HIP_X1 = KNEE_X1 - TH * Math.sin(THIGH_RAD);
const HIP_Y1 = KNEE_Y1 + TH * Math.cos(THIGH_RAD);

// 0.35 s stand -> 1.35 s sit into Chair Pose -> 2.60 s hold -> 1.35 s stand up -> 0.35 s stand
function chairAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

// Mirror engine.js basisQ([0,1,0], [1,0,0]): +X(left)->-Z, +Y(up)->+Y, +Z(front)->+X
const baseRot = v => [v[2], v[1], -v[0]];

function bodyState(u) {
  // Negative rotation about +Z leans torso FORWARD (+X); net forward lean = 34 deg (inside 30-40 deg)
  const hipLean = lerp(0, -37, u);
  const waistLift = lerp(0, +3, u); // subtle +3 deg chest lift keeps upper spine long and straight (zero hunch)
  const qP = v => rotV(baseRot(v), [0, 0, 1], hipLean);
  const qU = v => rotV(qP(v), [0, 0, 1], waistLift);
  const hOff = qP(sub(REST.hip('left'), REST.pelvis));
  const hx = lerp(HIP_X0, HIP_X1, u);
  const hy = lerp(HIP_Y0, HIP_Y1, u);
  const pel = [+(hx - hOff[0]).toFixed(5), +(hy - hOff[1]).toFixed(5), 0];
  const W = add(pel, qP(sub(REST.waist, REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const shR = add(W, qU(sub(REST.shoulder('right'), REST.waist)));
  return { pel, hipLean: +hipLean.toFixed(3), waistLift: +waistLift.toFixed(3), shL, shR };
}

// Straight arms sweep smoothly forward & up beside ears: -82 deg at sides -> +56 deg collinear with 34 deg forward-leaning spine
function armState(u, s) {
  const sy = sg(s); // left = +1 (-Z), right = -1 (+Z)
  const st = bodyState(u);
  const S = s === 'left' ? st.shL : st.shR;
  const elev = lerp(-82, 56, u) * Math.PI / 180;
  const ce = Math.cos(elev), se = Math.sin(elev);
  const wrist = [+(S[0] + ARM_R * ce).toFixed(5), +(S[1] + ARM_R * se).toFixed(5), +S[2].toFixed(5)];
  const finger = [+ce.toFixed(5), +se.toFixed(5), 0];
  // Palms facing each other: left (-Z) palm -> +Z; right (+Z) palm -> -Z
  const normal = [0, 0, sy];
  // Elbow pole smoothly stays slightly behind-below the arm line
  const pole = [
    +(S[0] + 0.25 * ce - 0.18).toFixed(4),
    +(S[1] + 0.25 * se - 0.16).toFixed(4),
    +(S[2] - sy * 0.10).toFixed(4),
  ];
  return { wrist, finger, normal, pole };
}

const chairHand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => armState(chairAt(t), s).wrist,
  finger: t => armState(chairAt(t), s).finger,
  normal: t => armState(chairAt(t), s).normal,
  pole: t => armState(chairAt(t), s).pole,
});

const P = build(DUR, {
  pelvis: t => bodyState(chairAt(t)).pel,
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => bodyState(chairAt(t)).hipLean]] },
  chest: { waist: [[[0, 0, 1], t => bodyState(chairAt(t)).waistLift]] },
  hands: { left: chairHand('left'), right: chairHand('right') },
  feet: {
    left: { mode: 'floor', at: [0, -FOOT_Z], heading: 90, pole: [0.55, 0.48, -FOOT_Z] },
    right: { mode: 'floor', at: [0, FOOT_Z], heading: 90, pole: [0.55, 0.48, FOOT_Z] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { chair: chairAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Neutral-to-gently-lifted gaze (-14 deg extension against 34 deg forward lean -> looks comfortably ~20 deg forward-ahead)
const headGaze = perFrame(DUR, t => [+lerp(0, -14, chairAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-chair-pose',
  name: '幻椅式',
  nameEn: 'Chair Pose',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headGaze, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['quads', 'glutes', 'erectors', 'deltoids'], side: 'both', pulseTrack: 'chair', pulseBase: 0.35 },
  camera: { dir: [0.55, 0.22, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.80, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
