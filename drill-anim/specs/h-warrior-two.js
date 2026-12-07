// h-warrior-two 战士二式（Warrior II / Virabhadrasana II） · antigravity/fitness-r14-anti
// Wide standing -> Enter Warrior II hold (left leg forward, startingSide: "left") -> Return to wide standing (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, hips & chest open sideways toward +Z (camera), body left = +X (front leg), body right = -X (back leg).
// Round 2 final:
// - Exact flat floor-mode ankle height ANK_Y = 0.0840 m -> zero leg-clamp warnings, 0.0 mm foot drift, dead-flush soles.
// - Wide stance (~1.25 m): front (left) foot straight forward (+X, heading +90 deg), back (right) foot perpendicular / slightly
//   turned in (~80 deg to front foot, heading +10 deg).
// - Front (left) knee bends smoothly from straight (~173.5 deg) to ~91-92 deg stacked directly over the left ankle and tracking
//   strictly over the 2nd/3rd toes (+X, zero valgus collapse). Back (right) leg stays straight (~173.5 deg >= 172 deg) throughout.
// - Hips open sideways (+Z) and spine strictly vertical; subtle +8 deg thoracic yaw + +60 deg neck rotation (v5r2.head) yields
//   +68 deg gaze straight over the front left fingertips while arms remain collinear along +-X parallel to the floor
//   (elbow ~173.5 deg >= 172 deg, palms down, shoulders gently relaxed away from ears via scapulaShift).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, sg, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height measured in V5 sandbox
const HIP_X_OFF = REST.hip('left')[0]; // +0.081543 m
const HIP_Y_OFF = REST.hip('left')[1] - REST.pelvis[1]; // -0.04759 m
const HIP_Z_OFF = REST.hip('left')[2] - REST.pelvis[2]; // -0.004532 m
const LEG = 0.8252; // ~173.5 deg straight leg (>= 172 deg, zero reach clamp)
const ARM_R = 0.4840; // ~172.5..173.3 deg straight arm (>= 172 deg on all 180 frames, zero reach warning)

// Target Warrior II hold (u = 1): front knee ~92 deg stacked over ankle, thigh nearly horizontal (+3 deg), back leg straight
const THIGH_TILT = 3 * Math.PI / 180;
const SHIN_TILT = 2 * Math.PI / 180;
const KNEE_Y1 = ANK_Y + SH * Math.cos(SHIN_TILT);
const HIP_Y1 = KNEE_Y1 + TH * Math.sin(THIGH_TILT);
const DX_FRONT1 = TH * Math.cos(THIGH_TILT) - SH * Math.sin(SHIN_TILT);
const DY1 = HIP_Y1 - ANK_Y;
const DX_BACK1 = Math.sqrt(LEG * LEG - DY1 * DY1);
const STANCE_W = DX_BACK1 + 2 * HIP_X_OFF + DX_FRONT1;
const BACK_X = +(-STANCE_W / 2).toFixed(4);
const FRONT_X = +(STANCE_W / 2).toFixed(4);

// Centered upright wide standing (u = 0): both legs straight (= LEG) on exact same fixed feet
const DX0 = (STANCE_W - 2 * HIP_X_OFF) / 2;
const DY0 = Math.sqrt(LEG * LEG - DX0 * DX0);
const THETA0 = Math.atan2(DX0, DY0);
const THETA1 = Math.atan2(DX_BACK1, DY1);

// 0.35 s wide standing -> 1.35 s enter Warrior II -> 2.60 s hold -> 1.35 s return to stand -> 0.35 s wide standing
function holdAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

function pelvisAt(t) {
  const u = holdAt(t);
  const th = lerp(THETA0, THETA1, u);
  const hipRx = BACK_X + LEG * Math.sin(th);
  const hipY = ANK_Y + LEG * Math.cos(th);
  const px = hipRx + HIP_X_OFF;
  const py = hipY - HIP_Y_OFF;
  const pz = -HIP_Z_OFF; // puts leftHip.z == rightHip.z == 0, dead-aligned with both ankles
  return [+px.toFixed(5), +py.toFixed(5), +pz.toFixed(5)];
}

// Smooth sideways arm elevation in chest frame; counter-rotate by -chestYaw so arms remain collinear along exact world +-X
function armState(t, s) {
  const u = holdAt(t);
  const sy = sg(s); // left = +1 (+X front arm), right = -1 (-X back arm)
  const chestYaw = lerp(0, 8, u);
  const elev = lerp(-76, 0, u) * Math.PI / 180;
  const ce = Math.cos(elev), se = Math.sin(elev);
  const sh = REST.shoulder(s);
  const shY = sh[1];
  // Desired arm vector, palm normal, and elbow offset in world-aligned (+X/+Y/+Z) frame, then rotated into chest frame (-chestYaw)
  const dirW = [sy * ce, se, 0];
  const nrmW = [sy * se, -ce, 0];
  const dirC = rotV(dirW, [0, 1, 0], -chestYaw);
  const nrmC = rotV(nrmW, [0, 1, 0], -chestYaw);
  const poleOffC = rotV([sy * 0.25 * ce, 0.25 * se - 0.04, -0.28], [0, 1, 0], -chestYaw);
  const wrist = [
    +(sh[0] + ARM_R * dirC[0]).toFixed(5),
    +(shY + ARM_R * dirC[1]).toFixed(5),
    +(sh[2] + ARM_R * dirC[2]).toFixed(5),
  ];
  const finger = dirC.map(x => +x.toFixed(5));
  const normal = nrmC.map(x => +x.toFixed(5));
  const poleUp = [
    +(sh[0] + poleOffC[0]).toFixed(4),
    +(shY + poleOffC[1]).toFixed(4),
    +(sh[2] + poleOffC[2]).toFixed(4),
  ];
  return { wrist, finger, normal, poleUp };
}

const warriorHand = s => ({
  mode: 'free',
  frame: 'chest',
  relax: 0,
  wrist: t => armState(t, s).wrist,
  finger: t => armState(t, s).finger,
  normal: t => armState(t, s).normal,
  poleUp: t => armState(t, s).poleUp,
});

const P = build(DUR, {
  pelvis: pelvisAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [] },
  chest: { waist: [[[0, 1, 0], t => +lerp(0, 8, holdAt(t)).toFixed(3)]] },
  hands: { left: warriorHand('left'), right: warriorHand('right') },
  feet: {
    // Front (left) foot: toes straight forward along +X (heading +90); knee pole strictly along +X (tracks over 2nd/3rd toes)
    left: { mode: 'floor', at: [FRONT_X, 0], heading: 90, pole: [+(FRONT_X + 0.45).toFixed(4), 0.52, 0] },
    // Back (right) foot: turned perpendicular / slightly inward ~10 deg (heading +10, ~80 deg to front foot), straight leg
    right: { mode: 'floor', at: [BACK_X, 0], heading: 10, pole: [+(BACK_X + 0.12).toFixed(4), 0.48, 0.55] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { warrior: holdAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// +8 deg upper-chest yaw + +60 deg neck/head turn = +68 deg gaze straight over front left fingertips
const headGaze = perFrame(DUR, t => [0, 0, +lerp(0, 60, holdAt(t)).toFixed(2)]);

export default {
  id: 'h-warrior-two',
  name: '战士二式',
  nameEn: 'Warrior II',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headGaze, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['quads', 'glutes', 'adductors', 'deltoids'], side: 'both', pulseTrack: 'warrior', pulseBase: 0.35 },
  camera: { dir: [0.35, 0.22, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 920, height: 820, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
