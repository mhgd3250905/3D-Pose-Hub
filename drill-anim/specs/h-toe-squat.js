// h-toe-squat 跪坐勾趾足底拉伸 · antigravity/fitness-b7-anti
// Kneeling Toe Squat (Broken Toe Pose): toes tucked under on mat (heels upright), knees planted on mat, buttocks settle squarely onto heels -> hold upright -> ease slightly up to start (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const KNEE_Y = 0.028, KNEE_X = 0.095, KNEE_Z = 0.145;
const ANK_Y_APPROX = 0.2394; // pitch=76 floor mode actual ankle height on V5
const SHIN_RUN = Math.sqrt(SH * SH - (ANK_Y_APPROX - KNEE_Y) ** 2);
const ANK_Z = +(KNEE_Z - SHIN_RUN).toFixed(4); // fixed toes/ankles position -> zero pin drift

function depthAt(t) {
  if (t < 0.30) return 0;
  if (t < 1.35) return ez((t - 0.30) / 1.05);
  if (t < 4.65) return 1;
  if (t < 5.85) return 1 - ez((t - 4.65) / 1.20);
  return 0;
}

function poseAt(t) {
  const u = depthAt(t);
  const hipY = lerp(0.320, 0.276, u);
  const hTilt = lerp(-3, -6, u);
  const wTilt = -hTilt; // keep upper torso vertical (0 deg)
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hTilt]] };
  const waist = [[[1, 0, 0], wTilt]];
  const b0 = bodyX([0, 0, 0], hips, waist);
  const h0 = b0.hip('left');
  const thighRun = Math.sqrt(Math.max(0.01, TH * TH - (hipY - KNEE_Y) ** 2));
  const targetHipZ = KNEE_Z - thighRun;
  const P = [0, hipY - h0[1], targetHipZ - h0[2]];
  const X = bodyX(P, hips, waist);
  return { P, hips, waist, X, hTilt, wTilt };
}

function handOnThigh(s, t) {
  const { X } = poseAt(t), sx = sg(s);
  const H = X.hip(s), K = [sx * KNEE_X, KNEE_Y, KNEE_Z];
  const f = 0.26;
  const wrist = [
    +(lerp(H[0], K[0], f) + sx * 0.032).toFixed(5),
    +(lerp(H[1], K[1], f) + 0.088).toFixed(5),
    +(lerp(H[2], K[2], f)).toFixed(5),
  ];
  const pole = [+(wrist[0] + sx * 0.26).toFixed(4), +(wrist[1] + 0.14).toFixed(4), +(wrist[2] - 0.20).toFixed(4)];
  return { wrist, pole };
}

const handFn = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => handOnThigh(s, t).wrist,
  finger: [0, -0.45, 0.89],
  normal: [0, -1, 0],
  pole: t => handOnThigh(s, t).pole,
});

const footFn = s => ({
  mode: 'floor',
  at: [sg(s) * KNEE_X, ANK_Z],
  heading: 0,
  pitch: 76,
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
  sourceBatch: 'fitness-b7-anti',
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
  props: [{ type: 'mat', at: [0, 0, -0.08], size: [0.64, 1.40, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.4, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'thighL|footL', 'thighR|footR', 'torso|footL', 'torso|footR', 'handL|thighL', 'handR|thighR', 'forearmL|thighL', 'forearmR|thighR'],
  },
};
