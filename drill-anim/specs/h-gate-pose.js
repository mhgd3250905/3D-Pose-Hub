// h-gate-pose 跪姿门闩式侧伸 · antigravity/fitness-b4
// Tall kneel on left knee/shin, right leg extended straight right (-X) with right foot flat on mat.
// Start with arms in T-position -> bend trunk sideways to right (+Z rot, chest stays open forward) sliding right palm gently along right shin
// while left arm sweeps overhead to right -> hold 3 s -> return (3-3-2).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { footRot, tilt } from '../lib/foot-orient.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, len, nrm, ez, reach, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 9.0;
// Tempo 3-3-2: 0.5s T-pose hold -> 3.0s bend right -> 3.0s hold -> 2.0s return -> 0.5s hold
const uOf = t => {
  if (t < 0.5 || t > 8.5) return 0;
  if (t < 3.5) return ez((t - 0.5) / 3.0);
  if (t < 6.5) return 1;
  return 1 - ez((t - 6.5) / 2.0);
};

// Left knee directly under left hip on mat, left shin pointing straight back (-Z)
const KL = [0.09, 0.048, 0.0];
const SHIN_L_DIR = nrm([0.0, 0.017, -0.416]);
const AL = add(KL, mul(SHIN_L_DIR, SH));
const ROT_L = footRot(tilt(SHIN_L_DIR, [1, 0, 0], 28), [0, -1, 0], [-1, 0, 0]);

// Right hip at P_PEL[0] - 0.0815 = -0.0735, right leg extended straight (-X) to foot flat on mat
const P_PEL_X = 0.008;
const PY = 0.048 + TH + (REST.pelvis[1] - REST.hip('left')[1]);
const HR_X = P_PEL_X - 0.0815;
const HR_Y = PY - (REST.pelvis[1] - REST.hip('right')[1]);
const R_LEG_LEN = reach(TH, SH, 176);
const ANKLE_R_Y = 0.0842;
const R_DX = Math.sqrt(Math.max(0.01, R_LEG_LEN * R_LEG_LEN - (HR_Y - ANKLE_R_Y) ** 2));
const AR = [HR_X - R_DX, ANKLE_R_Y, 0.0];
const P_PEL = [P_PEL_X, PY, 0.0]; // left hip sits over KL [0.09]

// Positive rotation about +Z bends trunk toward -X (right side) in pure frontal plane (no forward chest collapse)
const bendDeg = t => 38 * uOf(t);
const hipsDesc = { up: [0, 1, 0], front: [0, 0, 1], rot: [] };
const waistDesc = [[[0, 0, 1], bendDeg]];

const ARM_R = reach(UA, FA, 174);

function armTargets(side, t) {
  const u = uOf(t);
  const b = bendDeg(t);
  const X = bodyX(P_PEL, hipsDesc, [[[0, 0, 1], b]]);
  const S = X.shoulder(side);
  if (side === 'right') {
    // Starts at horizontal T (-X: angle 180 deg) -> lowers down parallel to extended right leg (~ -140 deg, hovering ~25 mm above shin!)
    // Compute clean wrist resting gently over upper right shin at u=1
    const tPos = add(mul(AR, 0.62), mul([S[0], HR_Y, 0], 0.38)); // along right leg
    const onLegW = [tPos[0] + 0.04, tPos[1] + 0.118, 0.02];
    const tPoseW = add(S, [-ARM_R, -0.02, 0]);
    const rawW = add(mul(tPoseW, 1 - u), mul(onLegW, u));
    const dir = nrm(sub(rawW, S));
    const W = add(S, mul(dir, ARM_R));
    const f = nrm(dir);
    const norm = [0, -1, 0]; // palm faces leg/down
    const pole = add(S, add(mul(dir, 0.22), [0.05, 0.14, -0.18]));
    return { wrist: W.map(v => +v.toFixed(5)), finger: f.map(v => +v.toFixed(5)), normal: norm, pole: pole.map(v => +v.toFixed(5)) };
  } else {
    // Left arm starts horizontal T (+X: 0 deg) -> sweeps smoothly up overhead (+90 deg) -> reaches right past ear (~145 deg, clearing head!)
    const ang = (0 + 138 * u) * Math.PI / 180; // 0 = +X, 90 = +Y, 138 = up & right (-X)
    const dir = nrm([Math.cos(ang), Math.sin(ang), 0.05 * u]);
    const W = add(S, mul(dir, ARM_R));
    const f = dir;
    // Palm faces down/right toward head at overhead, down at T-pose
    const norm = nrm([Math.sin(ang) * 0.8 + (1 - u) * 0.2, -Math.cos(ang), 0]);
    const pole = add(S, add(mul(dir, 0.22), [0.10, 0.12, -0.22]));
    return { wrist: W.map(v => +v.toFixed(5)), finger: f.map(v => +v.toFixed(5)), normal: norm.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)) };
  }
}

const P = build(DUR, {
  pelvis: P_PEL,
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: t => armTargets('left', t).wrist, finger: t => armTargets('left', t).finger, normal: t => armTargets('left', t).normal, pole: t => armTargets('left', t).pole },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => armTargets('right', t).wrist, finger: t => armTargets('right', t).finger, normal: t => armTargets('right', t).normal, pole: t => armTargets('right', t).pole },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: AL.map(v => +v.toFixed(5)), rot: ROT_L, pole: [KL[0], KL[1] + 0.35, KL[2] + 0.05] },
    right: { mode: 'free', frame: 'world', ankle: AR.map(v => +v.toFixed(5)), rot: [[[0, 1, 0], -10]], pole: [AR[0] * 0.55, (HR_Y + ANKLE_R_Y) * 0.5 + 0.08, 0.65] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: uOf });

const openHand = perFrame(DUR, () => SHAPES.open);

export default {
  id: 'h-gate-pose',
  name: '跪姿门闩式侧伸',
  nameEn: 'Kneeling Gate Pose Side Stretch',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: openHand, right: openHand } },
  highlight: { groups: ['obliques', 'adductors'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  camera: { dir: [0, 0.18, 1], fit: ['head', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'pelvis'], pad: 0.14, k: 1.0, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 800, cx: 512, cy: 520 },
  stillAt: 5.0,
  props: [{ type: 'mat', at: [-0.25, 0, 0], size: [1.83, 0.72, 0.006] }],
  keyFrames: [0.2, 2.0, 5.0, 7.5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }],
    straight: [{ j: 'knee.right', min: 170 }],
    allowContact: ['thighL|shinL'],
  },
};
