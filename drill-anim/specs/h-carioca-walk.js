// h-carioca-walk 慢速交叉步横移 · antigravity/fitness-b5-anti
// Slow controlled carioca lateral walk (no jumping): chest and head always face +Z while pelvis smoothly counter-rotates
// for front-cross and behind-cross steps moving left (+X), then returns cleanly back (-X) to start stance.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, sg, ez, reach, lerp } from './_fb4a-body.mjs';

const DUR = 9.0;
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 144);
const PEL_Y0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STAND_R));

// Landing Z within ±0.14 avoids reach clamp (0 warns), while zCtrl swings cleanly ±0.40..0.44 at crossovers
const STEPS = [
  { t0: 0.0, t1: 0.4, lx: 0.16, lz: 0.00, rx: -0.16, rz: 0.00, mv: null, lift: 0.00, zCtrl: 0.00, yaw0: 0, yaw1: 0 },
  { t0: 0.4, t1: 1.4, lx: 0.16, lz: 0.00, rx: 0.44, rz: 0.14, mv: 'R', lift: 0.075, zCtrl: 0.42, yaw0: 0, yaw1: 22 },    // R front cross +X
  { t0: 1.4, t1: 2.4, lx: 0.72, lz: -0.04, rx: 0.44, rz: 0.14, mv: 'L', lift: 0.060, zCtrl: -0.24, yaw0: 22, yaw1: 0 },  // L uncross +X
  { t0: 2.4, t1: 3.4, lx: 0.72, lz: -0.04, rx: 1.00, rz: -0.14, mv: 'R', lift: 0.075, zCtrl: -0.46, yaw0: 0, yaw1: -22 },// R behind cross +X
  { t0: 3.4, t1: 4.4, lx: 1.24, lz: 0.04, rx: 1.00, rz: -0.14, mv: 'L', lift: 0.060, zCtrl: 0.24, yaw0: -22, yaw1: 0 },  // L uncross +X
  { t0: 4.4, t1: 5.4, lx: 0.72, lz: 0.14, rx: 1.00, rz: -0.14, mv: 'L', lift: 0.075, zCtrl: 0.42, yaw0: 0, yaw1: -22 },  // L front cross -X
  { t0: 5.4, t1: 6.4, lx: 0.72, lz: 0.14, rx: 0.42, rz: -0.04, mv: 'R', lift: 0.060, zCtrl: -0.26, yaw0: -22, yaw1: 0 }, // R uncross -X
  { t0: 6.4, t1: 7.4, lx: 0.12, lz: -0.14, rx: 0.42, rz: -0.04, mv: 'L', lift: 0.075, zCtrl: -0.46, yaw0: 0, yaw1: 22 }, // L behind cross -X
  { t0: 7.4, t1: 8.3, lx: 0.12, lz: -0.14, rx: -0.16, rz: 0.00, mv: 'R', lift: 0.060, zCtrl: 0.24, yaw0: 22, yaw1: 0 },  // R uncross -X
  { t0: 8.3, t1: 8.85, lx: 0.16, lz: 0.00, rx: -0.16, rz: 0.00, mv: 'L', lift: 0.045, zCtrl: -0.10, yaw0: 0, yaw1: 0 },  // L square to start
  { t0: 8.85, t1: 9.0, lx: 0.16, lz: 0.00, rx: -0.16, rz: 0.00, mv: null, lift: 0.00, zCtrl: 0.00, yaw0: 0, yaw1: 0 },
];

const qbez = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c + u * u * b;

function stateAt(t) {
  let k = STEPS.length - 1;
  for (let i = 0; i < STEPS.length; i++) {
    if (t <= STEPS[i].t1 || i === STEPS.length - 1) { k = i; break; }
  }
  const st = STEPS[k];
  const pr = k > 0 ? STEPS[k - 1] : st;
  const raw = st.t1 > st.t0 ? (t - st.t0) / (st.t1 - st.t0) : 1;
  const u = ez(raw);
  const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, raw)));

  let lx = lerp(pr.lx, st.lx, u), lz = lerp(pr.lz, st.lz, u), ly = ANKLE_Y;
  let rx = lerp(pr.rx, st.rx, u), rz = lerp(pr.rz, st.rz, u), ry = ANKLE_Y;
  if (st.mv === 'L') {
    ly += st.lift * arc;
    lz = qbez(pr.lz, st.zCtrl, st.lz, u);
  } else if (st.mv === 'R') {
    ry += st.lift * arc;
    rz = qbez(pr.rz, st.zCtrl, st.rz, u);
  }
  const yaw = lerp(st.yaw0, st.yaw1, u);
  const px = 0.5 * (lx + rx);
  // Subtle lower on wide crossover reach so standing & swinging knees always stay comfortably bent (< 172 deg)
  const py = PEL_Y0 - 0.015 + 0.008 * arc;
  const pz = 0.35 * (lz + rz);
  return { lx, ly, lz, rx, ry, rz, px, py, pz, yaw, pitchL: st.mv === 'L' ? 12 * arc : 0, pitchR: st.mv === 'R' ? 12 * arc : 0 };
}

const armHand = s => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: [sg(s) * 0.31, 1.02, 0.24],
  finger: [sg(s) * 0.08, 0.25, 0.96],
  normal: [-sg(s), 0, 0],
  pole: [sg(s) * 0.34, 1.02, -0.20],
});

const P = build(DUR, {
  pelvis: t => { const s = stateAt(t); return [+s.px.toFixed(5), +s.py.toFixed(5), +s.pz.toFixed(5)]; },
  hips: {
    up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], 6], [[0, 1, 0], t => stateAt(t).yaw]],
  },
  chest: {
    waist: [[[1, 0, 0], 4], [[0, 1, 0], t => -stateAt(t).yaw]], // trunk always faces forward (+Z)!
  },
  hands: { left: armHand('left'), right: armHand('right') },
  feet: {
    left: {
      mode: 'free', frame: 'world',
      ankle: t => { const s = stateAt(t); return [+s.lx.toFixed(5), +s.ly.toFixed(5), +s.lz.toFixed(5)]; },
      rot: [[[0, 1, 0], 5], [[1, 0, 0], t => stateAt(t).pitchL]],
      pole: t => { const s = stateAt(t); return [+(s.lx + 0.10).toFixed(5), +(s.ly + 0.42).toFixed(5), +(s.lz + 0.36).toFixed(5)]; },
    },
    right: {
      mode: 'free', frame: 'world',
      ankle: t => { const s = stateAt(t); return [+s.rx.toFixed(5), +s.ry.toFixed(5), +s.rz.toFixed(5)]; },
      rot: [[[0, 1, 0], -5], [[1, 0, 0], t => stateAt(t).pitchR]],
      pole: t => { const s = stateAt(t); return [+(s.rx - 0.10).toFixed(5), +(s.ry + 0.42).toFixed(5), +(s.rz + 0.36).toFixed(5)]; },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { walk: t => (t % 2) / 2 });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-carioca-walk',
  name: '慢速交叉步横移',
  nameEn: 'Slow Carioca Lateral Walk',
  sourceBatch: 'fitness-b5-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['hip-rotators', 'adductors', 'calves'], side: 'both', pulseTrack: 'walk', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.16, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [],
  keyFrames: [0.9, 2.9, 4.9, 6.9],
  qa: { pins: [], straight: [], allowContact: [] },
};
