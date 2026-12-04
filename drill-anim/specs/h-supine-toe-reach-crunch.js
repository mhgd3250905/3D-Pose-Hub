// h-supine-toe-reach-crunch 仰卧直腿触脚尖卷腹 · antigravity/fitness-b9-anti
// Supine on mat, straight legs raised almost vertically (~82 deg) hip-width apart;
// upper trunk curls smoothly upward as straight arms reach toward toes, hold briefly, then lower cleanly (6.0 s, f179 == f0).
import { build, armWrist, armDir, REST, leg } from './_home-armfix-r1.mjs';
import { ez } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const DEG = Math.PI / 180;

function p(t) {
  if (t < 0.25) return 0;
  if (t < 1.95) return ez((t - 0.25) / 1.70);
  if (t < 3.05) return 1;
  if (t < 5.35) return 1 - ez((t - 3.05) / 2.30);
  return 0;
}

const PY = 0.139;
const TH = 0.409739814, SH = 0.416772719;
const LEG_ANG = 84 * DEG, KNEE_BEND = 3 * DEG;
const HIP_Z = 0.095;

function legAnkle(side) {
  const sg = side === 'left' ? 1 : -1;
  // Supine hips.up = [1,0,0], front = [0,1,0] -> hips world at rest approx [-0.047, PY - 0.0476, sg*0.0815]
  const hx = -0.0476, hy = PY - 0.012;
  const kx = hx - TH * Math.cos(LEG_ANG), ky = hy + TH * Math.sin(LEG_ANG);
  const shin = LEG_ANG - KNEE_BEND;
  const ax = kx - SH * Math.cos(shin), ay = ky + SH * Math.sin(shin);
  return [+ax.toFixed(5), +ay.toFixed(5), +(sg * HIP_Z).toFixed(5)];
}

const hand = s => {
  const sg = s === 'left' ? 1 : -1;
  const phi = t => 82 + 8 * p(t); // reach sharply upward toward the toes as upper torso curls up
  return {
    mode: 'free', frame: 'chest',
    wrist: t => armWrist(s, phi(t), 4, 0.4838).map(v => +v.toFixed(5)),
    finger: t => armDir(s, phi(t), 4).map(v => +v.toFixed(5)),
    normal: [-sg * 0.85, 0, -0.52],
    poleUp: [sg * 0.45, 0.25, -1.0],
    relax: 0,
  };
};

const foot = s => {
  const sg = s === 'left' ? 1 : -1;
  return {
    mode: 'free', frame: 'world',
    ankle: legAnkle(s),
    pole: [0.32, 0.56, sg * HIP_Z],
    rot: [[[0, 1, 0], -90], [[0, 0, 1], -168]],
  };
};

const P = build(DUR, {
  pelvis: [0, PY, 0],
  hips: { up: [1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], 4]] },
  chest: { waist: [[[0, 0, 1], t => +(3 + 30 * p(t)).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { reach: p });

const handStraight = perFrame(DUR, () => SHAPES.open);

export default {
  id: 'h-supine-toe-reach-crunch',
  name: '仰卧直腿触脚尖卷腹',
  nameEn: 'Supine Toe Reach Crunch',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handStraight, right: handStraight } },
  highlight: { groups: ['abs'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  camera: { dir: [0.22, 0.38, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 780, cx: 512, cy: 520 },
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0.22, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.0, 1.4, 2.5, 5.95],
  qa: {
    pins: [],
    straight: [{ j: 'elbow.left', min: 168 }, { j: 'elbow.right', min: 168 }, { j: 'knee.left', min: 168 }, { j: 'knee.right', min: 168 }],
    allowContact: [],
  },
};
