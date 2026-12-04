// h-chair-sissy-squat 扶椅西西深蹲 · antigravity/fitness-b9-anti
// Standing facing +Z (+X left) with left hand resting lightly on chair backrest edge ([0.36, 0.988, 0.004]).
// Rise onto balls of both feet (+32 deg pitch), drive knees forward while leaning thighs + torso back in ONE straight shoulder-hip-knee line (-34 deg X rot), pause, press back up (6.0 s, f179 == f0).
import { build, armWrist, armDir } from './_home-armfix-r1.mjs';
import { ez, REST, TH, SH, restToWorld } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const DEG = Math.PI / 180;

function p(t) {
  if (t < 0.25) return 0;
  if (t < 2.15) return ez((t - 0.25) / 1.90);
  if (t < 2.95) return 1;
  if (t < 5.45) return 1 - ez((t - 2.95) / 2.50);
  return 0;
}

// Compute exact pelvis from ankle -> shin(+52*u) -> knee -> thigh(-32*u) -> hip so knee bends cleanly ~96 deg with straight thigh-trunk line!
const TOE_ARM = 0.165, ANKLE_Y0 = 0.0842, HX = 0.095;
const pitchDeg = t => 32 * p(t);

function sissyPose(t) {
  const u = p(t);
  const th = pitchDeg(t) * DEG;
  const az = TOE_ARM * (1 - Math.cos(th));
  const ay = ANKLE_Y0 + TOE_ARM * Math.sin(th);
  const shinFwd = (3 + 51 * u) * DEG; // forward from vertical
  const thighBack = (-2 - 31 * u) * DEG; // backward lean (-X rotation tilts thighs+torso backward!)
  const ky = ay + SH * Math.cos(shinFwd);
  const kz = az + SH * Math.sin(shinFwd);
  const hy = ky + TH * Math.cos(thighBack);
  const hz = kz + TH * Math.sin(thighBack);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +(thighBack / DEG).toFixed(2)]] };
  const hr = REST.hip('left');
  const dPelvis = restToWorld(hips, REST.pelvis.map((v, i) => v - hr[i]));
  return {
    az: +az.toFixed(5),
    hips,
    pelvis: [0, +(hy + dPelvis[1]).toFixed(5), +(hz + dPelvis[2]).toFixed(5)],
  };
}

const foot = s => {
  const sg = s === 'left' ? 1 : -1;
  return {
    mode: 'floor',
    at: t => [sg * HX, sissyPose(t).az],
    heading: 0,
    pitch: pitchDeg,
    pole: [sg * HX, 0.45, 1.2],
  };
};

const P = build(DUR, {
  pelvis: t => sissyPose(t).pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(-2 - 31 * p(t)).toFixed(2)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, palmAt: [0.46, 1.04, 0.24], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0.68, 1.00, 0.05] },
    right: {
      mode: 'free', frame: 'chest', relax: 0,
      wrist: t => armWrist('right', 16 + 14 * p(t), 22, 0.468).map(v => +v.toFixed(5)),
      finger: t => armDir('right', 16 + 14 * p(t), 22).map(v => +v.toFixed(5)),
      normal: [-0.85, -0.35, -0.38],
      poleUp: [-0.25, 0.92, -0.25],
    },
  },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sissy: p });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-chair-sissy-squat',
  name: '扶椅西西深蹲',
  nameEn: 'Chair-Supported Sissy Squat',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['quadriceps'], side: 'both', pulseTrack: 'sissy', pulseBase: 0.3 },
  camera: { dir: [-0.88, 0.20, 0.62], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 515 },
  stillAt: 2.5,
  props: [{ type: 'chair', at: [0.51, 0, 0.42], yaw: 0, height: 0.45, width: 0.44, depth: 0.42, back: 0.61 }],
  keyFrames: [0.0, 1.3, 2.5, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};
