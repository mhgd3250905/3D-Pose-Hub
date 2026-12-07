// h-reverse-warrior 反战士式（Reverse Warrior / Viparita Virabhadrasana） · antigravity/fitness-r14-anti
// Wide standing -> Enter Reverse Warrior hold (left leg forward, startingSide: "left") -> Return to wide standing (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, hips & chest open sideways toward +Z (camera), body left = +X (front leg), body right = -X (back leg).
// - Wide Warrior-II stance (~1.23 m), both feet flat & pinned (0.0 mm drift): front (left) foot straight forward (+X, heading +90 deg),
//   back (right) foot perpendicular / slightly turned in (heading +10 deg, ~80 deg to front foot).
// - Front (left) knee bends smoothly to ~91-92 deg stacked directly over left ankle & tracking strictly over 2nd/3rd toes (+X, zero valgus);
//   back (right) leg stays straight (~173.5 deg >= 172 deg) throughout.
// - Torso side-bends cleanly toward the back (-X) leg (hips +6 deg + waist +24 deg = +30 deg from vertical) while chest stays 100% open sideways toward +Z.
// - Front (left) arm sweeps smoothly up past the left ear reaching up-and-back (+122 deg, elbow >= 172 deg, palm facing inward/downward).
// - Back (right) hand rests lightly on the outer mid-back-thigh (well above the back knee, never pressing on the knee).
// - Head turns gently up toward the lifted front hand via v5r2.head.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, add, sub, mul, nrm, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const LEG = 0.8252; // ~173.5 deg straight leg (>= 172 deg, zero reach clamp)
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

const HIP_TILT1 = 6; // subtle +6 deg pelvis side-tilt toward back (-X) leg while keeping deep front lunge
const WAIST_TILT1 = 24; // +24 deg lateral sidebend toward back leg -> total +30 deg graceful side-arch, chest open +Z
const TOP_ARM_DEG = 122; // front (left) arm reaches up-and-back (32 deg past vertical toward -X, parallel to arched spine)

// Solve exact fixed stance width at u=1 so front knee = ~92 deg over ankle and back leg = LEG (~173.5 deg)
const qP1 = v => rotV(v, [0, 0, 1], HIP_TILT1);
const hLoff1 = qP1(sub(REST.hip('left'), REST.pelvis));
const hRoff1 = qP1(sub(REST.hip('right'), REST.pelvis));
const THIGH_TILT = 3 * Math.PI / 180;
const SHIN_TILT = 2 * Math.PI / 180;
const KNEE_Y1 = ANK_Y + SH * Math.cos(SHIN_TILT);
const HIP_LY1 = KNEE_Y1 + TH * Math.sin(THIGH_TILT);
const PEL_Y1 = HIP_LY1 - hLoff1[1];
const HIP_RY1 = PEL_Y1 + hRoff1[1];
const DX_FRONT1 = TH * Math.cos(THIGH_TILT) - SH * Math.sin(SHIN_TILT);
const DY_BACK1 = HIP_RY1 - ANK_Y;
const DX_BACK1 = Math.sqrt(LEG * LEG - DY_BACK1 * DY_BACK1);
const STANCE_W = DX_BACK1 + (hLoff1[0] - hRoff1[0]) + DX_FRONT1;
const BACK_X = +(-STANCE_W / 2).toFixed(4);
const FRONT_X = +(STANCE_W / 2).toFixed(4);

// At u=0 (upright wide standing, hipTilt=0, both legs straight = LEG)
const HIP_X0 = REST.hip('left')[0];
const DX0 = (STANCE_W - 2 * HIP_X0) / 2;
const DY0 = Math.sqrt(LEG * LEG - DX0 * DX0);
const THETA0 = Math.atan2(DX0, DY0);
const THETA1 = Math.atan2(DX_BACK1, DY_BACK1);

// 0.35 s wide standing -> 1.35 s enter Reverse Warrior -> 2.60 s hold -> 1.35 s return -> 0.35 s standing
function poseAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

function bodyState(u) {
  const hipTilt = lerp(0, HIP_TILT1, u);
  const waistTilt = lerp(0, WAIST_TILT1, u);
  const qP = v => rotV(v, [0, 0, 1], hipTilt);
  const qU = v => rotV(qP(v), [0, 0, 1], waistTilt);
  const hRoff = qP(sub(REST.hip('right'), REST.pelvis));
  const hLoff = qP(sub(REST.hip('left'), REST.pelvis));
  const th = lerp(THETA0, THETA1, u);
  const hipRx = BACK_X + LEG * Math.sin(th);
  const hipRy = ANK_Y + LEG * Math.cos(th);
  const pel = [
    +(hipRx - hRoff[0]).toFixed(5),
    +(hipRy - hRoff[1]).toFixed(5),
    +(-hLoff[2]).toFixed(5),
  ];
  const hipR = add(pel, hRoff);
  const W = add(pel, qP(sub(REST.waist, REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const shR = add(W, qU(sub(REST.shoulder('right'), REST.waist)));
  return { pel, hipR, shL, shR, hipTilt: +hipTilt.toFixed(3), waistTilt: +waistTilt.toFixed(3) };
}

// Front (left) arm: sweeps smoothly in a clean lateral arc from side (-76 deg) up through 0 -> +90 -> +122 deg (up-and-back past left ear)
function leftArmState(u) {
  const st = bodyState(u);
  const S = st.shL;
  const ang = lerp(-76, TOP_ARM_DEG, u) * Math.PI / 180;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const wrist = [
    +(S[0] + ARM_R * ca).toFixed(5),
    +(S[1] + ARM_R * sa).toFixed(5),
    +(S[2] + lerp(0, 0.02, u)).toFixed(5),
  ];
  const finger = [+ca.toFixed(5), +sa.toFixed(5), 0];
  // Continuous anatomical external rotation: u=0 palm inward [-0.97,-0.24,0]; mid-sweep palm forward +Z; u=1 palm down/inward [-sa,+ca,0]
  const roll = lerp(180, 0, u) * Math.PI / 180;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const normal = [+(-cr * sa).toFixed(5), +(cr * ca).toFixed(5), +sr.toFixed(5)];
  // Align elbow pole with finger x normal so humerus externally rotates with the palm ("flip the palm") -> ~0 deg forearm twist!
  const px = finger[1] * normal[2] - finger[2] * normal[1];
  const py = finger[2] * normal[0] - finger[0] * normal[2];
  const pz = finger[0] * normal[1] - finger[1] * normal[0];
  const pole = [
    +(S[0] + 0.25 * ca + 0.28 * px).toFixed(4),
    +(S[1] + 0.25 * sa + 0.28 * py).toFixed(4),
    +(S[2] + 0.28 * pz).toFixed(4),
  ];
  return { wrist, finger, normal, pole };
}

// Back (right) arm: relaxed at side (u=0) -> glides lightly onto the outer mid-back-thigh (u=1, well above knee, zero clip, zero wrist kink)
function rightArmState(u) {
  const st = bodyState(u);
  const S = st.shR;
  // u=0 relaxed straight arm at right side (-104 deg)
  const elev0 = -104 * Math.PI / 180;
  const w0 = [S[0] + ARM_R * Math.cos(elev0), S[1] + ARM_R * Math.sin(elev0), S[2]];
  const f0 = [Math.cos(elev0), Math.sin(elev0), 0];
  const n0 = [-Math.sin(elev0), Math.cos(elev0), 0]; // palm inward (+X) toward thigh
  const p0 = [S[0] + 0.25 * Math.cos(elev0), S[1] + 0.25 * Math.sin(elev0), S[2] - 0.28];

  // u=1 light palm rest on outer mid-lower right thigh (d=0.31 m from hip, +0.128 m outward -> zero clip, relaxed ~135 deg elbow, well above knee)
  const ankR = [BACK_X, ANK_Y, 0];
  const legDir = nrm(sub(ankR, st.hipR));
  const thighOut = [legDir[1], -legDir[0], 0]; // outward-upward normal of outer right thigh
  const w1 = add(add(st.hipR, mul(legDir, 0.31)), add(mul(thighOut, 0.128), [0, 0, 0.015]));
  // Align fingers closely with the natural forearm line while resting lightly along the outer thigh (< 25 deg wrist swing)
  const armDir1 = nrm(sub(w1, S));
  const f1 = nrm(add(mul(legDir, 0.30), mul(armDir1, 0.70)));
  const n1Raw = mul(thighOut, -1);
  // Orthogonalize palm normal to f1 so hand frame is exact orthonormal
  const nDotF = n1Raw[0] * f1[0] + n1Raw[1] * f1[1] + n1Raw[2] * f1[2];
  const n1 = nrm([n1Raw[0] - nDotF * f1[0], n1Raw[1] - nDotF * f1[1], n1Raw[2] - nDotF * f1[2]]);
  const p1 = [
    S[0] + 0.45 * (w1[0] - S[0]) - 0.04,
    S[1] + 0.45 * (w1[1] - S[1]),
    S[2] - 0.24,
  ];

  // Gentle outward clearance arc during transition so hand/forearm never graze the outer thigh on entry/exit
  const arc = 0.032 * Math.sin(Math.PI * u);
  const wBlend = [
    lerp(w0[0], w1[0], u) + arc * thighOut[0],
    lerp(w0[1], w1[1], u) + arc * thighOut[1],
    lerp(w0[2], w1[2], u) + 0.025 * Math.sin(Math.PI * u),
  ];
  const dv = sub(wBlend, S);
  const dl = Math.hypot(dv[0], dv[1], dv[2]);
  const wrist = (dl > ARM_R ? add(S, mul(dv, ARM_R / dl)) : wBlend).map(x => +x.toFixed(5));
  const finger = nrm([lerp(f0[0], f1[0], u), lerp(f0[1], f1[1], u), lerp(f0[2], f1[2], u)]).map(x => +x.toFixed(5));
  const normal = nrm([lerp(n0[0], n1[0], u), lerp(n0[1], n1[1], u), lerp(n0[2], n1[2], u)]).map(x => +x.toFixed(5));
  const pole = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u)].map(x => +x.toFixed(4));
  return { wrist, finger, normal, pole };
}

const P = build(DUR, {
  pelvis: t => bodyState(poseAt(t)).pel,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => bodyState(poseAt(t)).hipTilt]] },
  chest: { waist: [[[0, 0, 1], t => bodyState(poseAt(t)).waistTilt]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => leftArmState(poseAt(t)).wrist,
      finger: t => leftArmState(poseAt(t)).finger,
      normal: t => leftArmState(poseAt(t)).normal,
      pole: t => leftArmState(poseAt(t)).pole,
    },
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => rightArmState(poseAt(t)).wrist,
      finger: t => rightArmState(poseAt(t)).finger,
      normal: t => rightArmState(poseAt(t)).normal,
      pole: t => rightArmState(poseAt(t)).pole,
    },
  },
  feet: {
    // Front (left) foot straight forward (+X, heading +90), knee pole strictly along +X (over 2nd/3rd toes)
    left: { mode: 'floor', at: [FRONT_X, 0], heading: 90, pole: [+(FRONT_X + 0.45).toFixed(4), 0.52, 0] },
    // Back (right) foot perpendicular / slightly turned in (+10 deg, ~80 deg to front foot), straight leg
    right: { mode: 'floor', at: [BACK_X, 0], heading: 10, pole: [+(BACK_X + 0.12).toFixed(4), 0.48, 0.55] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: poseAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Turn head gently up toward the lifted front (left) hand: flex -18 deg (chin up), lat +10 deg, rot +26 deg (turn left toward raised hand)
const headUp = perFrame(DUR, t => {
  const u = poseAt(t);
  return [+lerp(0, -18, u).toFixed(2), +lerp(0, 10, u).toFixed(2), +lerp(0, 26, u).toFixed(2)];
});

export default {
  id: 'h-reverse-warrior',
  name: '反战士式',
  nameEn: 'Reverse Warrior',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headUp, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['quads', 'obliques', 'lats', 'adductors'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.35, 0.22, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 920, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.left', min: 172 }],
    allowContact: ['handR|thighR'],
  },
};
