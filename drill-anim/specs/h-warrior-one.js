// h-warrior-one 战士一式（Warrior I / Virabhadrasana I） · antigravity/fitness-r14-anti
// Split wide standing -> Enter Warrior I hold (left leg forward, startingSide: "left") -> Return to standing (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, hips & chest squared straight forward +X, body left = -Z, body right = +Z.
// - Hip-width railroad-track stance (~1.09 m long, Z = +-0.115 m) so hips & chest stay squared forward +X; both feet flat & pinned (0.0 mm drift).
// - Front (left) foot straight forward (+X, heading +90 deg), front knee bends smoothly to ~92 deg stacked directly over left ankle & over 2nd/3rd toes.
// - Back (right) foot turned outward ~45 deg (heading +45 deg, whole sole flat on mat), back leg straight (~173.5 deg >= 172 deg) throughout.
// - Both arms sweep smoothly forward and straight overhead past the ears (elbow ~173.3 deg >= 172 deg, palms facing each other), proud open chest,
//   gaze level to gently upward (+10 deg via v5r2.head).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, sg, add, sub, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const FOOT_Z = 0.115; // hip-width lateral track for squared forward hips
const HIP_Z = REST.hip('left')[0]; // 0.081543 m
const HIP_Y_OFF = REST.hip('left')[1] - REST.pelvis[1]; // -0.04759 m
const HIP_X_OFF = REST.hip('left')[2] - REST.pelvis[2]; // -0.004532 m (in +X front frame)
const DZ = FOOT_Z - HIP_Z;
const LEG = 0.8252; // ~173.5 deg straight leg (>= 172 deg, zero reach clamp)
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

// Target Warrior I hold (u = 1): front knee ~92 deg stacked over ankle, back leg straight (= LEG)
const THIGH_TILT = 4 * Math.PI / 180;
const SHIN_TILT = 2 * Math.PI / 180;
const KNEE_Y1 = ANK_Y + SH * Math.cos(SHIN_TILT);
const HIP_Y1 = KNEE_Y1 + TH * Math.sin(THIGH_TILT);
const DX_FRONT1 = Math.sqrt(Math.max(0, TH * TH - DZ * DZ)) * Math.cos(THIGH_TILT) - SH * Math.sin(SHIN_TILT);
const DY1 = HIP_Y1 - ANK_Y;
const DX_BACK1 = Math.sqrt(LEG * LEG - DY1 * DY1 - DZ * DZ);
const STANCE_W = DX_BACK1 + DX_FRONT1;
const BACK_X = +(-STANCE_W / 2).toFixed(4);
const FRONT_X = +(STANCE_W / 2).toFixed(4);

// Centered split standing (u = 0): both legs straight (= LEG) on exact same fixed feet
const DX0 = STANCE_W / 2;
const DY0 = Math.sqrt(LEG * LEG - DX0 * DX0 - DZ * DZ);
const THETA0 = Math.atan2(DX0, DY0);
const THETA1 = Math.atan2(DX_BACK1, DY1);

// 0.35 s split stand -> 1.35 s enter Warrior I -> 2.60 s hold -> 1.35 s return -> 0.35 s stand
function holdAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

// Mirror engine.js basisQ([0,1,0], [1,0,0]): +X(left)->-Z, +Y(up)->+Y, +Z(front)->+X
const baseRot = v => [v[2], v[1], -v[0]];

function bodyState(u) {
  const th = lerp(THETA0, THETA1, u);
  const legInPlane = Math.sqrt(LEG * LEG - DZ * DZ);
  const hipX = BACK_X + legInPlane * Math.sin(th);
  const hipY = ANK_Y + legInPlane * Math.cos(th);
  const pel = [+(hipX - HIP_X_OFF).toFixed(5), +(hipY - HIP_Y_OFF).toFixed(5), 0];
  // Proud slight chest extension (+4 deg back about +Z -> lifts sternum slightly while keeping spine vertical)
  const waistDeg = +lerp(0, 4, u).toFixed(3);
  const qU = v => rotV(baseRot(v), [0, 0, 1], waistDeg);
  const W = add(pel, baseRot(sub(REST.waist, REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const shR = add(W, qU(sub(REST.shoulder('right'), REST.waist)));
  return { pel, waistDeg, shL, shR };
}

// Arms: sweep smoothly forward & straight up overhead beside ears (-78 deg -> +90 deg), palms facing each other (zero twist)
function armState(u, s) {
  const sy = sg(s); // left = +1 (-Z), right = -1 (+Z)
  const st = bodyState(u);
  const S = s === 'left' ? st.shL : st.shR;
  const elev = lerp(-78, 90, u) * Math.PI / 180;
  const ce = Math.cos(elev), se = Math.sin(elev);
  const wrist = [+(S[0] + ARM_R * ce).toFixed(5), +(S[1] + ARM_R * se).toFixed(5), +S[2].toFixed(5)];
  const finger = [+ce.toFixed(5), +se.toFixed(5), 0];
  // Palms facing each other: left (-Z) palm -> +Z; right (+Z) palm -> -Z
  const normal = [0, 0, sy];
  // Elbow pole smoothly stays slightly behind the arm line (back/down at sides -> back at overhead)
  const pole = [
    +(S[0] + 0.25 * ce - 0.24 * Math.max(0, se) - 0.14).toFixed(4),
    +(S[1] + 0.25 * se - 0.14 * Math.max(0, ce)).toFixed(4),
    +(S[2] - sy * 0.10).toFixed(4),
  ];
  return { wrist, finger, normal, pole };
}

const w1Hand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => armState(holdAt(t), s).wrist,
  finger: t => armState(holdAt(t), s).finger,
  normal: t => armState(holdAt(t), s).normal,
  pole: t => armState(holdAt(t), s).pole,
});

const P = build(DUR, {
  pelvis: t => bodyState(holdAt(t)).pel,
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [] },
  chest: { waist: [[[0, 0, 1], t => bodyState(holdAt(t)).waistDeg]] },
  hands: { left: w1Hand('left'), right: w1Hand('right') },
  feet: {
    // Front (left) foot straight forward (+X, heading +90), knee pole strictly along +X over 2nd/3rd toes
    left: { mode: 'floor', at: [FRONT_X, -FOOT_Z], heading: 90, pole: [+(FRONT_X + 0.45).toFixed(4), 0.52, -FOOT_Z] },
    // Back (right) foot turned outward ~45 deg (heading +45 -> toes [+0.707, 0, +0.707]), whole sole flat on mat
    right: { mode: 'floor', at: [BACK_X, FOOT_Z], heading: 45, pole: [+(BACK_X + 0.35).toFixed(4), 0.48, +(FOOT_Z + 0.35).toFixed(4)] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { warrior: holdAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Gaze level forward to gently slightly upward (+10 deg) during Warrior I hold
const headGaze = perFrame(DUR, t => [+lerp(0, -10, holdAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-warrior-one',
  name: '战士一式',
  nameEn: 'Warrior I',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headGaze, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['quads', 'glutes', 'hip-flexors', 'deltoids'], side: 'both', pulseTrack: 'warrior', pulseBase: 0.35 },
  camera: { dir: [0.45, 0.22, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
