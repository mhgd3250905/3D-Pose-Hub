// h-half-kneeling-hip-rock 半跪髋前推摇 · antigravity/fitness-b8-anti
// Half-kneeling facing +Z: right knee on mat (toes tucked), left foot planted flat ahead, hands on waist/hips, upright torso.
// Pelvis glides horizontally forward +12 cm into hip-flexor stretch -> hold -> glide smoothly back to start (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const KNEE_R_Z = -0.14, KNEE_R_Y = 0.038, ANK_Y_TUCK = 0.225;
const SHIN_R_RUN = Math.sqrt(SH * SH - (ANK_Y_TUCK - KNEE_R_Y) ** 2);
const ANK_R_Z = +(KNEE_R_Z - SHIN_R_RUN).toFixed(4);

function rockAt(t) {
  if (t < 0.25) return 0;
  if (t < 2.00) return ez((t - 0.25) / 1.75);
  if (t < 3.25) return 1;
  if (t < 5.75) return 1 - ez((t - 3.25) / 2.50);
  return 0;
}

const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -4]] };
const waistFixed = [[[1, 0, 0], 4]];
const b0 = bodyX([0, 0, 0], hipsFixed, waistFixed);
const hipOff = b0.hip('right');

function pelAt(t) {
  const targetZ = lerp(-0.08, +0.04, rockAt(t));
  // Lower hip slightly along circular arc about pinned rear knee so kneeR stays grounded (+1..4 mm) all cycle
  const targetY = KNEE_R_Y + Math.sqrt(Math.max(0.01, TH * TH - (targetZ - KNEE_R_Z) ** 2)) - 0.004;
  return [0, +(targetY - hipOff[1]).toFixed(5), +(targetZ - hipOff[2]).toFixed(5)];
}

const hipHand = s => {
  const sy = sg(s);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => { const P = pelAt(t); return [+(sy * 0.21).toFixed(5), +(P[1] + 0.05).toFixed(5), +(P[2] + 0.01).toFixed(5)]; },
    finger: [-sy * 0.35, -0.75, 0.55],
    normal: [-sy, 0, 0],
    pole: t => { const P = pelAt(t); return [+(sy * 0.42).toFixed(4), +(P[1] + 0.22).toFixed(4), +(P[2] - 0.18).toFixed(4)]; },
  };
};

const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsFixed,
  chest: { waist: waistFixed },
  hands: { left: hipHand('left'), right: hipHand('right') },
  feet: {
    left: { mode: 'floor', at: [0.11, 0.40], heading: 0, pole: [0.11, 0.48, 0.72] },
    right: { mode: 'floor', at: [-0.09, ANK_R_Z], heading: 0, pitch: 66, pole: [-0.09, KNEE_R_Y, KNEE_R_Z] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: rockAt });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-half-kneeling-hip-rock',
  name: '半跪髋前推摇',
  nameEn: 'Half-Kneeling Hip Flexor Rock',
  sourceBatch: 'fitness-b8-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['hip-flexors', 'quadriceps'], side: 'right', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.85, 0.25, 0.65], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 520 },
  stillAt: 2.4,
  props: [{ type: 'mat', at: [0, 0, 0.05], size: [0.64, 1.45, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: ['thighR|shinR'],
  },
};
