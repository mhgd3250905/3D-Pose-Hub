// h-warrior-three 战士三式（Warrior III / Virabhadrasana III） · antigravity/fitness-r14-anti
// Upright standing -> Smooth single-leg hinge into horizontal Warrior III balance (standing on left leg, startingSide: "left") -> Return to standing (6.0 s, 180 frames, f179==f0).
// Coordinate frame: upright +Y, front +X, body left = -Z (standing leg), body right = +Z (lifted back leg).
// - Standing (left) foot pinned flat on mat (0.0 mm drift) at [0, -FOOT_Z], standing knee softly unlocked (~168-170 deg >= 165 deg).
// - Pelvis stays strictly level / squared to the floor (0 deg roll, zero hip opening) while hinging forward to horizontal (~-86 deg).
// - Lifted back (right) leg extends straight behind (~173.5 deg >= 172 deg) in one horizontal line with the torso, back toes pointing down toward mat.
// - Both arms reach straight forward beside the ears (elbow ~173.3 deg >= 172 deg, palms facing each other), completing a crisp horizontal T-line.
// - Neutral long neck gazing softly down toward the mat ahead of the standing foot.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, ez, lerp, sg, add, sub, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_Y = 0.0840; // exact flat floor-mode shoe ankle height
const FOOT_Z = 0.082; // matches hip lateral offset (0.0815 m) so standing leg stays plumb vertical
const LEG_STRAIGHT = 0.8252; // ~173.5 deg straight leg (>= 172 deg, zero reach clamp)
const LEG_SOFT = 0.8220; // ~168-169 deg soft standing knee (>= 165 deg, visibly unlocked)
const ARM_R = 0.4840; // ~173.3 deg straight arm (>= 172 deg, zero reach warning)

// 0.35 s standing -> 1.45 s hinge into Warrior III -> 2.40 s hold -> 1.45 s return to stand -> 0.35 s standing
function poseAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.80) return ez((t - 0.35) / 1.45);
  if (t < 4.20) return 1;
  if (t < 5.65) return 1 - ez((t - 4.20) / 1.45);
  return 0;
}

// Mirror engine.js basisQ([0,1,0], [1,0,0]): +X(left)->-Z, +Y(up)->+Y, +Z(front)->+X
const baseRot = v => [v[2], v[1], -v[0]];

function bodyState(u) {
  // Hinge torso forward from 0 deg (upright) to -86 deg (horizontal +X, proud +4 deg above dead level)
  const hipPitch = lerp(0, -86, u);
  const waistDeg = lerp(0, 2, u); // subtle +2 deg proud upper back -> long straight flat spine
  const qP = v => rotV(baseRot(v), [0, 0, 1], hipPitch);
  const qU = v => rotV(qP(v), [0, 0, 1], waistDeg);
  const hLoff = qP(sub(REST.hip('left'), REST.pelvis));
  const hRoff = qP(sub(REST.hip('right'), REST.pelvis));

  // Pin leftHip directly over standing left ankle [0, ANK_Y, -FOOT_Z] at exact distance standLen
  const standLen = lerp(LEG_STRAIGHT, LEG_SOFT, u);
  const hipLx = lerp(0, -0.015, u);
  const hipLy = ANK_Y + Math.sqrt(standLen * standLen - hipLx * hipLx);
  const hipLz = -FOOT_Z;
  const pel = [
    +(hipLx - hLoff[0]).toFixed(5),
    +(hipLy - hLoff[1]).toFixed(5),
    +(hipLz - hLoff[2]).toFixed(5),
  ];
  const hipR = add(pel, hRoff);
  const W = add(pel, qP(sub(REST.waist, REST.pelvis)));
  const shL = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const shR = add(W, qU(sub(REST.shoulder('right'), REST.waist)));
  return { pel, hipR, shL, shR, hipPitch: +hipPitch.toFixed(3), waistDeg: +waistDeg.toFixed(3) };
}

// Lifted back (right) leg: sweeps smoothly from standing flat on mat (-90 deg) to dead-horizontal backward (-181 deg) in sync with torso hinge
function rightLegState(u) {
  const st = bodyState(u);
  const hr = st.hipR;
  // Angle in XY plane from +X: -90 deg = straight down; -181 deg = dead horizontal (-X) slightly level with torso height
  const legU = Math.pow(u, 0.85);
  const ang = lerp(-90, -181, legU) * Math.PI / 180;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ankle = [
    +(hr[0] + LEG_STRAIGHT * ca).toFixed(5),
    +(hr[1] + LEG_STRAIGHT * sa).toFixed(5),
    +FOOT_Z.toFixed(5),
  ];
  // Keep back foot level while clearing the mat (u <= 0.25), then smoothly rotate toes straight DOWN toward mat (0.0 mm floor dip!)
  const fpU = u <= 0.25 ? 0 : ez((u - 0.25) / 0.75);
  const footPitch = +lerp(0, -82, fpU).toFixed(3);
  // Knee pole rotates with the leg from +X (forward while standing) to -Y (straight down while horizontal -> kneecap & toes face floor!)
  const poleOff = rotV([0.45, 0, 0], [0, 0, 1], lerp(0, -90, legU));
  const pole = [
    +(hr[0] + 0.42 * ca + poleOff[0]).toFixed(4),
    +(hr[1] + 0.42 * sa + poleOff[1]).toFixed(4),
    +FOOT_Z.toFixed(4),
  ];
  return { ankle, footPitch, pole };
}

// Both arms: sweep smoothly from resting at sides (-82 deg) to dead-horizontal forward (+3 deg) right beside ears, palms facing each other
function armState(u, s) {
  const sy = sg(s); // left = +1 (-Z), right = -1 (+Z)
  const st = bodyState(u);
  const S = s === 'left' ? st.shL : st.shR;
  const elev = lerp(-82, 3, u) * Math.PI / 180;
  const ce = Math.cos(elev), se = Math.sin(elev);
  const wrist = [
    +(S[0] + ARM_R * ce).toFixed(5),
    +(S[1] + ARM_R * se).toFixed(5),
    +S[2].toFixed(5),
  ];
  const finger = [+ce.toFixed(5), +se.toFixed(5), 0];
  // Palms facing each other (thumbs pointing up +Y)
  const normal = [0, 0, sy];
  // Elbow pole smoothly stays slightly behind/below arm line (zero twist/pinch)
  const pole = [
    +(S[0] + 0.25 * ce - 0.14 * (1 - u)).toFixed(4),
    +(S[1] + 0.25 * se - 0.24 * u).toFixed(4),
    +(S[2] - sy * 0.10).toFixed(4),
  ];
  return { wrist, finger, normal, pole };
}

const w3Hand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => armState(poseAt(t), s).wrist,
  finger: t => armState(poseAt(t), s).finger,
  normal: t => armState(poseAt(t), s).normal,
  pole: t => armState(poseAt(t), s).pole,
});

const P = build(DUR, {
  pelvis: t => bodyState(poseAt(t)).pel,
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => bodyState(poseAt(t)).hipPitch]] },
  chest: { waist: [[[0, 0, 1], t => bodyState(poseAt(t)).waistDeg]] },
  hands: { left: w3Hand('left'), right: w3Hand('right') },
  feet: {
    // Standing (left) foot pinned flat on mat at [0, -FOOT_Z], toes +X, knee pole strictly +X (zero valgus)
    left: { mode: 'floor', at: [0, -FOOT_Z], heading: 90, pole: [0.45, 0.52, -FOOT_Z] },
    // Lifted back (right) foot starts flat on mat at u=0 and sweeps smoothly back to horizontal Warrior III line
    right: {
      mode: 'free',
      frame: 'world',
      ankle: t => rightLegState(poseAt(t)).ankle,
      rot: [[[0, 1, 0], 90], [[0, 0, 1], t => rightLegState(poseAt(t)).footPitch]],
      pole: t => rightLegState(poseAt(t)).pole,
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { balance: poseAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Keep neck neutral and long in line with horizontal spine, gazing softly down toward the mat
const headNeutral = perFrame(DUR, t => [+lerp(0, -6, poseAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-warrior-three',
  name: '战士三式',
  nameEn: 'Warrior III',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headNeutral, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['glutes', 'hamstrings', 'erectors', 'quads'], side: 'both', pulseTrack: 'balance', pulseBase: 0.35 },
  camera: { dir: [0.35, 0.20, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 920, height: 820, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.8, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};
