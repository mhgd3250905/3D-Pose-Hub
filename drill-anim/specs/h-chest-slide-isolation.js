// h-chest-slide-isolation 站姿胸腔左右平移 · antigravity/fitness-b7-anti
// Standing shoulder-width, pelvis & legs locked completely stationary, arms extended out to sides (palms down),
// pure horizontal rib-cage side slide left (+X, ~6.1 cm) -> hold -> right (-X, ~-6.1 cm) -> hold -> return center, head & shoulders upright/level (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, reach, sg } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 170);
const STANCE_DX = 0.16 - REST.hip('left')[0]; // 0.0785 m lateral stance offset
const PY0 = +(REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + Math.sqrt(STAND_R * STAND_R - STANCE_DX * STANCE_DX)))).toFixed(5);
const WAIST_L = REST.waist[1] - REST.pelvis[1]; // 0.1220 m

// Body lumbar roll alpha (deg around +Z) paired with exact waist counter-roll (-alpha) -> pure horizontal rib-cage translation, 0 deg head/shoulder tilt!
function alphaAt(t) {
  if (t < 0.20) return 0;
  if (t < 1.35) return -18 * ez((t - 0.20) / 1.15);           // slide left (+X)
  if (t < 1.85) return -18;
  if (t < 3.95) return -18 + 36 * ez((t - 1.85) / 2.10);      // slide right (-X)
  if (t < 4.45) return 18;
  if (t < 5.85) return 18 * (1 - ez((t - 4.45) / 1.40));      // return center
  return 0;
}

function shoulderWorld(s, t) {
  const aRad = alphaAt(t) * Math.PI / 180;
  const dx = -WAIST_L * Math.sin(aRad);
  const dy = -WAIST_L * (1 - Math.cos(aRad));
  const rs = REST.shoulder(s);
  return [rs[0] + dx, PY0 + (rs[1] - REST.pelvis[1]) + dy, rs[2]];
}

const sideArm = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => {
    const S = shoulderWorld(s, t), sy = sg(s);
    return [+(S[0] + sy * 0.44).toFixed(5), +(S[1] - 0.09).toFixed(5), +(S[2] + 0.08).toFixed(5)];
  },
  finger: [sg(s), -0.15, 0.18],
  normal: [0, -1, 0],
  pole: t => {
    const S = shoulderWorld(s, t), sy = sg(s);
    return [+(S[0] + sy * 0.22).toFixed(4), +(S[1] - 0.05).toFixed(4), +(S[2] - 0.22).toFixed(4)];
  },
});

const standFoot = s => ({
  mode: 'floor',
  at: [sg(s) * 0.16, 0],
  heading: sg(s) * 6,
  pole: [sg(s) * 0.19, 0.48, 0.85],
});

const P = build(DUR, {
  pelvis: [0, PY0, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [] },
  chest: {
    body: [[[0, 0, 1], t => +alphaAt(t).toFixed(2)]],
    waist: [[[0, 0, 1], t => +(-alphaAt(t)).toFixed(2)]],
  },
  hands: { left: sideArm('left'), right: sideArm('right') },
  feet: { left: standFoot('left'), right: standFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { isolate: t => Math.abs(alphaAt(t)) / 18 });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-chest-slide-isolation',
  name: '站姿胸腔左右平移',
  nameEn: 'Standing Rib-Cage Side Slide',
  sourceBatch: 'fitness-b7-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'isolate', pulseBase: 0.35 },
  camera: { dir: [0.04, 0.14, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 780, cx: 512, cy: 520 },
  stillAt: 1.7,
  props: [],
  keyFrames: [0.0, 1.65, 4.15, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 165 }, { j: 'knee.right', min: 165 }],
    allowContact: [],
  },
};
