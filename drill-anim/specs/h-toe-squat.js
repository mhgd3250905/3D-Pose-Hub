// h-toe-squat 跪坐勾趾足底拉伸 · antigravity/fitness-r14-anti
// Kneeling Toe Squat (Broken Toe Pose): knees planted squarely on mat (shin <= 3 mm),
// toes tucked under on mat (pitch=68 deg, heels upright, zero foot pin drift),
// torso upright with hands resting on thighs; hips settle smoothly down onto upright heels -> hold -> ease up (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const KNEE_X = 0.095;
const KNEE_Y = 0.0265;
const KNEE_Z = 0.165;
const FOOT_PITCH = 68;
// Exact V5 floor-mode ankle height at pitch=68 deg (measured from Round 1/2: leftAnkle.y = 0.2403)
const ANK_Y_EXACT = 0.2403;
const SHIN_RUN = Math.sqrt(SH * SH - (ANK_Y_EXACT - KNEE_Y) ** 2);
const ANK_Z = +(KNEE_Z - SHIN_RUN).toFixed(4);

function depthAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.55) return ez((t - 0.35) / 1.20);
  if (t < 4.55) return 1;
  if (t < 5.75) return 1 - ez((t - 4.55) / 1.20);
  return 0;
}

function poseAt(t) {
  const u = depthAt(t);
  // Sit down squarely onto upright heels (knee ~21..42 deg, zero shin|torso clip)
  const hipY = lerp(0.420, 0.350, u);
  const hTilt = lerp(-2, -5, u);
  const wTilt = -hTilt; // keep upper torso tall and vertical
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hTilt]] };
  const waist = [[[1, 0, 0], wTilt]];
  const b0 = bodyX([0, 0, 0], hips, waist);
  const h0 = b0.hip('left');
  const dx = KNEE_X - h0[0];
  const thighRun = Math.sqrt(Math.max(0.01, TH * TH - (hipY - KNEE_Y) ** 2 - dx * dx));
  const targetHipZ = KNEE_Z - thighRun;
  const P = [0, hipY - h0[1], targetHipZ - h0[2]];
  const X = bodyX(P, hips, waist);
  return { P, hips, waist, X, hTilt, wTilt, u };
}

function handOnThigh(s, t) {
  const { X, u } = poseAt(t), sx = sg(s);
  const H = X.hip(s), K = [sx * KNEE_X, KNEE_Y, KNEE_Z];
  // Compute exact thigh slope tangent (d) and outward front-thigh normal (n) so palms conform flush with neutral wrists
  const vx = K[0] - H[0], vy = K[1] - H[1], vz = K[2] - H[2];
  const L = Math.hypot(vx, vy, vz);
  const d = [vx / L, vy / L, vz / L];
  const nL = Math.hypot(d[2], -d[1]);
  const n = [0, d[2] / nL, -d[1] / nL];
  const f = lerp(0.03, 0.10, u);
  const r = 0.095;
  const wrist = [
    +(lerp(H[0], K[0], f) + sx * 0.068).toFixed(5),
    +(lerp(H[1], K[1], f) + n[1] * r).toFixed(5),
    +(lerp(H[2], K[2], f) + n[2] * r).toFixed(5),
  ];
  const finger = [+(d[0]).toFixed(4), +(d[1]).toFixed(4), +(d[2]).toFixed(4)];
  const nx = -sx * 0.38, ny = -n[1], nz = -n[2];
  const nmL = Math.hypot(nx, ny, nz);
  const normal = [+(nx / nmL).toFixed(4), +(ny / nmL).toFixed(4), +(nz / nmL).toFixed(4)];
  const pole = [
    +(wrist[0] + sx * 0.20).toFixed(4),
    +(wrist[1] + 0.16).toFixed(4),
    +(wrist[2] - 0.30).toFixed(4),
  ];
  return { wrist, finger, normal, pole };
}

const handFn = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => handOnThigh(s, t).wrist,
  finger: t => handOnThigh(s, t).finger,
  normal: t => handOnThigh(s, t).normal,
  pole: t => handOnThigh(s, t).pole,
});

const footFn = s => ({
  mode: 'floor',
  at: [sg(s) * KNEE_X, ANK_Z],
  heading: 0,
  pitch: FOOT_PITCH,
  pole: [sg(s) * KNEE_X, KNEE_Y, KNEE_Z],
});

const P = build(DUR, {
  pelvis: t => poseAt(t).P.map(v => +v.toFixed(5)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +poseAt(t).hTilt.toFixed(2)]] },
  chest: { waist: [[[1, 0, 0], t => +poseAt(t).wTilt.toFixed(2)]] },
  hands: { left: handFn('left'), right: handFn('right') },
  feet: { left: footFn('left'), right: footFn('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: depthAt });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-toe-squat',
  name: '跪坐勾趾足底拉伸',
  nameEn: 'Toe Squat',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['calves', 'quadriceps'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.4 },
  camera: { dir: [0.75, 0.28, 0.85], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0, 0, -0.06], size: [0.68, 1.40, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.5, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'thighL|footL', 'thighR|footR', 'torso|footL', 'torso|footR', 'handL|thighL', 'handR|thighR', 'forearmL|thighL', 'forearmR|thighR'],
  },
};
