// h-boat-pose 屈膝船式（Bent-Knee Boat Pose / Navasana） · antigravity/fitness-r14-anti
// Seated upright -> Lean back 45 deg & lift bent legs (shins parallel to floor, knee ~93 deg, straight horizontal arms palms facing) -> Return to seated (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, front +X, body left = -Z, body right = +Z.
// - Sit-bones grounded flush on mat throughout; straight neutral spine reclined to ~45 deg (zero lumbar rounding).
// - Seated start (u=0): feet flat on mat (~0 mm), upright torso (~10 deg), straight arms angled down beside knees.
// - Boat hold (u=1): feet lifted cleanly off mat, shins dead horizontal parallel to floor (knee ~93 deg),
//   straight arms horizontal parallel to floor (elbow >= 172 deg) with palms facing each other (thumbs up)
//   and clean lateral clearance outside the knees/shins; head flexed forward (+38 deg via v5r2.head) to look straight ahead.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, sg, add, sub, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const PEL_X = -0.15;
const PEL_Y0 = 0.098; // upright seated sit-bones flush on mat (+2 mm)
const PEL_Y1 = 0.122; // 45-deg reclined sit-bones flush on mat (+1.6 mm)
const LEG_Z = 0.095;
const ANK_Y0 = 0.084; // flat floor-mode shoe ankle height
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

// 0.35 s seated prep -> 1.35 s lift into Boat Pose -> 2.60 s hold -> 1.35 s lower back -> 0.35 s seated settled
function boatAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

// Mirror engine.js basisQ([0,1,0], [1,0,0]): +X(left)->-Z, +Y(up)->+Y, +Z(front)->+X
const baseRot = v => [v[2], v[1], -v[0]];

function bodyState(u) {
  const leanDeg = lerp(10, 47, u);
  const waistDeg = lerp(0, -3, u); // subtle -3 deg chest lift keeps upper back proud and straight (net ~44 deg)
  const qP = v => rotV(baseRot(v), [0, 0, 1], leanDeg);
  const qU = v => rotV(qP(v), [0, 0, 1], waistDeg);
  const pel = [PEL_X, +lerp(PEL_Y0, PEL_Y1, u).toFixed(5), 0];
  const W = add(pel, qP(sub(REST.waist, REST.pelvis)));
  const hipL = add(pel, qP(sub(REST.hip('left'), REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  return { pel, leanDeg: +leanDeg.toFixed(3), waistDeg: +waistDeg.toFixed(3), hipL, shL };
}

// Legs: u=0 flat feet on mat at [+0.44, 0.084]; u=1 thighs at 85 deg up-forward, shins dead horizontal (knee ~95 deg)
function legState(u, s) {
  const sy = sg(s); // left = +1 (-Z in world), right = -1 (+Z in world)
  const wz = -sy * LEG_Z;
  const st = bodyState(u);
  const hx = st.hipL[0], hy = st.hipL[1];

  // u=0 seated feet flat on mat
  const a0 = [0.43, ANK_Y0, wz];
  // u=1 Boat Pose hold: thigh angled 85 deg above +X -> knee ~93 deg with near-horizontal shin (-2 deg)
  const thAng = 85 * Math.PI / 180;
  const shAng = -2 * Math.PI / 180;
  const kx1 = hx + TH * Math.cos(thAng);
  const ky1 = hy + TH * Math.sin(thAng);
  const a1 = [kx1 + SH * Math.cos(shAng), ky1 + SH * Math.sin(shAng), wz];

  // Smooth arc lifting feet cleanly off mat
  const ankle = [
    +lerp(a0[0], a1[0], u).toFixed(5),
    +(lerp(a0[1], a1[1], u) + 0.03 * Math.sin(Math.PI * u)).toFixed(5),
    +wz.toFixed(5),
  ];
  // Foot pitch: 0 deg flat sole on mat at u=0 -> -40 deg natural relaxed/lightly pointed foot in Boat Pose
  const footPitch = +lerp(0, -40, u).toFixed(3);
  const pole = [+(hx + 0.16).toFixed(4), +(hy + 0.65).toFixed(4), +wz.toFixed(4)];
  return { ankle, footPitch, pole };
}

const boatFoot = s => ({
  mode: 'free',
  frame: 'world',
  ankle: t => legState(boatAt(t), s).ankle,
  // rot([0,1,0], +90) points toes +Z -> +X; rot([0,0,1], footPitch) tilts toes gently up/forward in Boat Pose
  rot: [[[0, 1, 0], 90], [[0, 0, 1], t => legState(boatAt(t), s).footPitch]],
  pole: t => legState(boatAt(t), s).pole,
});

// Arms: straight forward, palms facing each other (left at -Z normal +Z; right at +Z normal -Z; thumbs up)
function armState(u, s) {
  const sy = sg(s); // left = +1 (-Z), right = -1 (+Z)
  const st = bodyState(u);
  const sx = st.shL[0], syY = st.shL[1], sz = -sy * Math.abs(st.shL[2]);
  // Slight outward splay (+4 cm at wrist) so straight arms glide cleanly outside knees/shins with zero clip
  const dz = -sy * 0.045;
  const elev = lerp(-34, 0, u) * Math.PI / 180;
  const horiz = Math.sqrt(ARM_R * ARM_R - dz * dz);
  const dx = horiz * Math.cos(elev);
  const dy = horiz * Math.sin(elev);
  const wrist = [+(sx + dx).toFixed(5), +(syY + dy).toFixed(5), +(sz + dz).toFixed(5)];
  const finger = [+(Math.cos(elev)).toFixed(5), +(Math.sin(elev)).toFixed(5), 0];
  // Palms facing each other: left hand (-Z) palm normal = +Z, right hand (+Z) palm normal = -Z
  const normal = [0, 0, sy];
  const pole = [+(sx + 0.22 * Math.cos(elev)).toFixed(4), +(syY + 0.22 * Math.sin(elev) - 0.16).toFixed(4), +(sz - sy * 0.14).toFixed(4)];
  return { wrist, finger, normal, pole };
}

const boatHand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => armState(boatAt(t), s).wrist,
  finger: t => armState(boatAt(t), s).finger,
  normal: t => armState(boatAt(t), s).normal,
  pole: t => armState(boatAt(t), s).pole,
});

const P = build(DUR, {
  pelvis: t => bodyState(boatAt(t)).pel,
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => bodyState(boatAt(t)).leanDeg]] },
  chest: { waist: [[[0, 0, 1], t => bodyState(boatAt(t)).waistDeg]] },
  hands: { left: boatHand('left'), right: boatHand('right') },
  feet: { left: boatFoot('left'), right: boatFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hold: boatAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Recline 44 deg back -> flex head forward +32 deg so gaze points cleanly toward raised toes with a natural neck line
const headForward = perFrame(DUR, t => [+lerp(8, 32, boatAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-boat-pose',
  name: '屈膝船式',
  nameEn: 'Bent-Knee Boat Pose',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headForward, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'hip-flexors', 'quads'], side: 'both', pulseTrack: 'hold', pulseBase: 0.35 },
  camera: { dir: [0.55, 0.30, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.05, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
