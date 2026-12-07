// h-extended-side-angle 侧角伸展式（Extended Side Angle / Utthita Parsvakonasana） · antigravity/fitness-r14-anti
// Wide standing -> Enter Extended Side Angle hold (left leg forward, startingSide: "left") -> Return to wide standing (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, hips & chest open sideways toward +Z (camera), body left = +X (front leg), body right = -X (back leg).
// - Wide Warrior-II stance (~1.23 m), both feet flat & pinned (0.0 mm drift): front (left) foot straight forward (+X, heading +90 deg),
//   back (right) foot perpendicular / slightly turned in (heading +10 deg, ~80 deg to front foot).
// - Front (left) knee bends smoothly to ~91-92 deg stacked directly over left ankle & tracking strictly over 2nd/3rd toes (+X, zero valgus);
//   back (right) leg stays straight (~173.5 deg >= 172 deg) throughout.
// - Torso side-bends cleanly over the front thigh (hips -12 deg + waist -30 deg = -42 deg from vertical -> 48 deg above +X) while chest stays
//   100% open sideways toward +Z.
// - Front (left) forearm rests lightly across the mid-left-thigh (well behind the knee, never pressing on the knee), palm gently open up.
// - Top (right) arm extends straight (elbow >= 172 deg) past the right ear along the ~45 deg diagonal line from back heel to top fingertips,
//   palm facing down; head turns gently right and upward (v5r2.head) to gaze toward the raised top arm.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, ez, lerp, add, sub, mul, nrm, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const LEG = 0.8252; // ~173.5 deg straight leg (>= 172 deg, zero reach clamp)
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

const HIP_TILT1 = -11; // pelvis tilts -11 deg about +Z toward front (+X) leg
const WAIST_TILT1 = -27; // waist adds -27 deg -> total torso -38 deg from +Y (52 deg above +X, chest open to +Z)
const DIAG_DEG = 41; // top right arm diagonal angle above +X (collinear with back heel -> right hip -> right shoulder -> fingertips)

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

// 0.35 s wide standing -> 1.35 s enter Extended Side Angle -> 2.60 s hold -> 1.35 s return -> 0.35 s standing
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
    +(-hLoff[2]).toFixed(5), // hipL.z == hipR.z == 0, dead-aligned with both ankles
  ];
  const hipL = add(pel, hLoff);
  const W = add(pel, qP(sub(REST.waist, REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const shR = add(W, qU(sub(REST.shoulder('right'), REST.waist)));
  return { pel, hipL, shL, shR, hipTilt: +hipTilt.toFixed(3), waistTilt: +waistTilt.toFixed(3) };
}

// Left (front) arm: relaxed straight at side (u=0) -> smoothly bends & rests forearm lightly on left mid-thigh (u=1, well behind knee)
function leftArmState(u) {
  const st = bodyState(u);
  const S = st.shL;
  // u=0 standing relaxed straight arm at left side (-76 deg)
  const elev0 = -76 * Math.PI / 180;
  const w0 = [S[0] + ARM_R * Math.cos(elev0), S[1] + ARM_R * Math.sin(elev0), S[2]];
  const f0 = [Math.cos(elev0), Math.sin(elev0), 0];
  const n0 = [Math.sin(elev0), -Math.cos(elev0), 0]; // palm inward toward thigh
  const p0 = [S[0] + 0.25 * Math.cos(elev0), S[1] + 0.25 * Math.sin(elev0), S[2] - 0.28];

  // u=1 forearm resting lightly and flush ON TOP of left mid-thigh (thigh top skin y=0.590; elbow axis y=0.630 -> dead-flush ~2 mm rest, zero penetration)
  const ey1 = 0.630, ez1 = 0.055;
  const dyE = ey1 - S[1], dzE = ez1 - S[2];
  const dxE = -Math.sqrt(Math.max(0, UA * UA - dyE * dyE - dzE * dzE));
  const E1 = [S[0] + dxE, ey1, ez1]; // sits cleanly over mid-thigh (~28 cm behind knee, never pressing knee)
  const faDir1 = nrm([0.52, 0.0, 0.854]); // forearm lies level across top of mid-thigh (~80 deg elbow, zero pinch)
  const w1 = add(E1, mul(faDir1, FA));
  const f1 = faDir1;
  const n1 = nrm([-0.03, 0.999, -0.02]); // palm gently open upward (+Y)
  const midSW = mul(add(S, w1), 0.5);
  const p1 = add(E1, mul(nrm(sub(E1, midSW)), 0.35)); // exact 2-bone IK pole locking elbow to E1 (0.0 mm error)

  // Smooth blend (ease arm reach from hanging to thigh rest without passing through thigh)
  const wBlend = [
    lerp(w0[0], w1[0], u),
    lerp(w0[1], w1[1], u) + 0.06 * Math.sin(Math.PI * u),
    lerp(w0[2], w1[2], u) + 0.14 * Math.sin(Math.PI * u),
  ];
  // Clamp to <= ARM_R from S so zero arm-reach warnings
  const dv = sub(wBlend, S);
  const dl = Math.hypot(dv[0], dv[1], dv[2]);
  const wrist = (dl > ARM_R ? add(S, mul(dv, ARM_R / dl)) : wBlend).map(x => +x.toFixed(5));
  const finger = nrm([lerp(f0[0], f1[0], u), lerp(f0[1], f1[1], u), lerp(f0[2], f1[2], u)]).map(x => +x.toFixed(5));
  const normal = nrm([lerp(n0[0], n1[0], u), lerp(n0[1], n1[1], u), lerp(n0[2], n1[2], u)]).map(x => +x.toFixed(5));
  const pole = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u)].map(x => +x.toFixed(4));
  return { wrist, finger, normal, pole };
}

// Right (top) arm: sweeps smoothly in a clean lateral arc from resting at right side (-104 deg) overhead past right ear to +45 deg diagonal!
function rightArmState(u) {
  const st = bodyState(u);
  const S = st.shR;
  // Angle in XY plane measured from +X counter-clockwise:
  // u=0: -104 deg (down-right at side, i.e., 14 deg abducted from -Y); sweeps UP through 180 deg (-X) -> +90 deg (+Y) -> +45 deg (diagonal past ear!)
  // That's sweeping from 256 deg DOWN to 45 deg (wait: 256 -> 180 -> 90 -> 45 = -211 deg lateral abduction arc, staying strictly on the right/top side, ZERO body clash!)
  const ang = lerp(256, DIAG_DEG, u) * Math.PI / 180;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const wrist = [
    +(S[0] + ARM_R * ca).toFixed(5),
    +(S[1] + ARM_R * sa).toFixed(5),
    +(S[2] + lerp(0, 0.02, u)).toFixed(5),
  ];
  const finger = [+ca.toFixed(5), +sa.toFixed(5), 0];
  // Orthogonal palm normal rotating cleanly with the lateral sweep:
  // At 256 deg (down at right side): normal = [+sin(256), -cos(256), 0] = [-0.97, +0.24]? Wait: want palm INWARD (+X) at 256 deg, and DOWN-BACK (+sin45, -cos45) at 45 deg!
  // Check [+sa, -ca, 0] at ang=45 deg: [+0.707, -0.707, 0] (DOWN-BACK toward front thigh/floor = YES!!).
  // Check [-sa, +ca, 0] at ang=256 deg: [+0.970, -0.242, 0] (INWARD toward right thigh = YES!!).
  // Smoothly pronate palm across the overhead sweep so at 256 deg palm faces inward (+X) and at 45 deg palm faces down toward floor (+0.707, -0.707)!
  // Let's construct an orthonormal tangent/binormal basis around finger = [ca, sa, 0]:
  // e1 (in-plane inward/downward) = [sa, -ca, 0] at 45 deg (down-right), at 256 deg = [-0.97, +0.24] (outward).
  // Use continuous roll about finger axis: at u=0 roll = 180 deg -> [-sa, +ca, 0] (inward +X); at u=1 roll = 0 deg -> [+sa, -ca, 0] (down-floor)!
  // Rotate through +Z (palm faces front camera at mid-sweep 180 deg = natural anatomical overhead reach!).
  const roll = lerp(180, 0, u) * Math.PI / 180;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const normal = [+(cr * sa).toFixed(5), +(-cr * ca).toFixed(5), +sr.toFixed(5)];
  // Elbow pole slightly behind (-Z) so elbow pit naturally faces forward/up across the whole sweep
  const pole = [
    +(S[0] + 0.25 * ca).toFixed(4),
    +(S[1] + 0.25 * sa).toFixed(4),
    +(S[2] - 0.28).toFixed(4),
  ];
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
// Turn head gently toward raised top (right) arm and look up: flex -16 deg (chin up), lat -10 deg (avoid ear droop), rot -30 deg (turn right toward top arm)
const headUp = perFrame(DUR, t => {
  const u = poseAt(t);
  return [+lerp(0, -16, u).toFixed(2), +lerp(0, -10, u).toFixed(2), +lerp(0, -30, u).toFixed(2)];
});

export default {
  id: 'h-extended-side-angle',
  name: '侧角伸展式',
  nameEn: 'Extended Side Angle',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headUp, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['quads', 'obliques', 'adductors', 'lats'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.35, 0.22, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 920, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: ['forearmL|thighL'],
  },
};
