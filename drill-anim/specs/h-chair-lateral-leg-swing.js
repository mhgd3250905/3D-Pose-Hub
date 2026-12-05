// h-chair-lateral-leg-swing 扶椅左右摆腿 · antigravity/fitness-b8-anti
// Standing facing +Z, left hand holding chair backrest steadily, left foot planted flat, right hand resting on hip.
// Right straight leg swings outward (-X, +38 deg) -> sweeps smoothly across in front of standing shin (+Z=0.18, +18 deg) -> returns clean upright (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, reach, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 171);
const PY0 = +(REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STAND_R))).toFixed(5);
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [] };
const X0 = bodyX([0, PY0, 0], hipsFixed, []);
const Hr0 = X0.hip('right');
const LEG_R = reach(TH, SH, 174);

// Angle aDeg: 0 = neutral standing (-0.095), +38 = outward right (-X), -20 = crossed in front (+Z=0.27 to clear left shin!)
function swingState(t) {
  let a = 0;
  if (t < 0.20) a = 0;
  else if (t < 1.50) a = 38 * ez((t - 0.20) / 1.30);
  else if (t < 3.60) a = 38 - 58 * ez((t - 1.50) / 2.10);
  else if (t < 4.30) a = -20;
  else if (t < 5.80) a = -20 * (1 - ez((t - 4.30) / 1.50));
  const rad = a * Math.PI / 180;
  const fwdZ = a < 0 ? 0.27 * Math.min(1, -a / 15) : 0.05 * (a / 38);
  const dx = -0.02 - LEG_R * Math.sin(rad);
  const dy = -Math.sqrt(Math.max(0.01, LEG_R * LEG_R - dx * dx - fwdZ * fwdZ)) + 0.004;
  return { a, ax: Hr0[0] + dx, ay: Hr0[1] + dy, az: Hr0[2] + fwdZ };
}

const P = build(DUR, {
  pelvis: [0, PY0, 0],
  hips: hipsFixed,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, palmAt: [0.36, 0.988, 0.004], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0.58, 0.96, -0.18] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: [-0.23, +(PY0 + 0.02).toFixed(4), 0.03], finger: [0.35, -0.82, 0.45], normal: [1, 0, 0], pole: [-0.46, +(PY0 + 0.22).toFixed(4), -0.18] },
  },
  feet: {
    left: { mode: 'floor', at: [0.085, 0], heading: 4, pole: [0.10, 0.48, 0.85] },
    right: {
      mode: 'free', frame: 'world',
      ankle: t => { const s = swingState(t); return [+s.ax.toFixed(5), +s.ay.toFixed(5), +s.az.toFixed(5)]; },
      rot: [[[0, 0, 1], t => +(-swingState(t).a).toFixed(2)]],
      pole: t => { const s = swingState(t); return [+s.ax.toFixed(4), +(s.ay + 0.42).toFixed(4), +(s.az + 0.55).toFixed(4)]; },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { swing: t => Math.abs(swingState(t).a) / 38 });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-chair-lateral-leg-swing',
  name: '扶椅左右摆腿',
  nameEn: 'Chair-Supported Lateral Leg Swing',
  sourceBatch: 'fitness-b8-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['hip-abductors', 'adductors'], side: 'right', pulseTrack: 'swing', pulseBase: 0.3 },
  camera: { dir: [0.06, 0.16, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 780, cx: 512, cy: 520 },
  stillAt: 1.8,
  props: [{ type: 'chair', at: [0.40, 0, 0.183], yaw: 0, height: 0.45, width: 0.44, depth: 0.42, back: 0.58 }],
  keyFrames: [0.0, 1.4, 3.5, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 168 }],
    allowContact: [],
  },
};
