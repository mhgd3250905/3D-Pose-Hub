// h-step-touch 侧点步律动 · antigravity/fitness-b6-anti
// Rhythmic side step-touch (~90 BPM, 4 beats x 2 = 5.33 s -> 5.6 s): feet together -> step big right (-X), bend knees softly & shift weight -> pull left foot to tap toe lightly beside right with double-knee dip -> step big left (+X) -> pull right foot to tap toe beside left. Natural rhythmic arm swing.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, ez, lerp, reach, sg, bodyX, add, mul, nrm } from './_fb4a-body.mjs';

const DUR = 6.0; // 8 beats * 0.75 s (exact 80 BPM -> 180 frames at 30 fps, whole-frame loop)
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 160);
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STAND_R));

// Beat waypoints [t0, t1, rx, lx, mv, tap, bounce, swing]
const BEATS = [
  { t0: 0.00, t1: 0.75, rx: -0.34, lx: 0.07, mv: 'R', bounce: 1, swing: -1 }, // Beat 1: R steps wide right (-X)
  { t0: 0.75, t1: 1.50, rx: -0.34, lx: -0.18, mv: 'L', tap: true, bounce: 1, swing: -1 }, // Beat 2: L pulls & toe-taps beside R
  { t0: 1.50, t1: 2.25, rx: -0.34, lx: 0.08, mv: 'L', bounce: 1, swing: 1 },  // Beat 3: L steps big back left (+X)
  { t0: 2.25, t1: 3.00, rx: -0.08, lx: 0.08, mv: 'R', tap: true, bounce: 1, swing: 1 },  // Beat 4: R pulls & toe-taps beside L
  { t0: 3.00, t1: 3.75, rx: -0.34, lx: 0.08, mv: 'R', bounce: 1, swing: -1 }, // Beat 5: R steps wide right
  { t0: 3.75, t1: 4.50, rx: -0.34, lx: -0.18, mv: 'L', tap: true, bounce: 1, swing: -1 }, // Beat 6: L taps
  { t0: 4.50, t1: 5.25, rx: -0.34, lx: 0.07, mv: 'L', bounce: 1, swing: 1 },  // Beat 7: L steps big left back to start
  { t0: 5.25, t1: 5.95, rx: -0.07, lx: 0.07, mv: 'R', tap: false, bounce: 1, swing: 0 }, // Beat 8: R closes smoothly back to exact start stance (0..5.95 -> f179==f0)
];
// Initial foot positions at t=0: L=+0.07, R=-0.07
const INIT = { rx: -0.07, lx: 0.07, swing: 0 };

function stateAt(t) {
  let k = 0;
  for (let i = 0; i < BEATS.length; i++) if (t >= BEATS[i].t0) k = i;
  const b = BEATS[k], p = k > 0 ? BEATS[k - 1] : INIT;
  const raw = Math.min(1, Math.max(0, (t - b.t0) / (b.t1 - b.t0)));
  const u = ez(raw);
  const arc = Math.sin(Math.PI * raw);

  let rx = lerp(p.rx, b.rx, u), lx = lerp(p.lx, b.lx, u);
  let ry = ANKLE_Y, ly = ANKLE_Y, rPitch = 0, lPitch = 0;
  if (b.mv === 'R') {
    ry += (b.tap ? 0.045 * arc : 0.055 * arc);
    if (b.tap) rPitch = 28 * u;
  } else {
    ly += (b.tap ? 0.045 * arc : 0.055 * arc);
    if (b.tap) lPitch = 28 * u;
  }
  // If ending a tap beat smoothly lift pitch back out on next step beat
  if (p.tap) {
    if (p.mv === 'R') rPitch = 28 * (1 - ez(raw * 2));
    if (p.mv === 'L') lPitch = 28 * (1 - ez(raw * 2));
  }

  // Weight & knee dip rhythm: peaks softly at each step landing and tap beat
  const dip = 0.032 * (0.5 - 0.5 * Math.cos(2 * Math.PI * raw));
  const weightX = b.tap ? (b.mv === 'L' ? rx + 0.04 : lx - 0.04) : (0.5 * (rx + lx));
  const px = lerp(0.5 * (p.rx + p.lx), weightX, u);
  const sw = lerp(p.swing, b.swing, u);
  return { rx, ry, lx, ly, rPitch, lPitch, px, py: PY0 - dip, swing: sw };
}

function handAt(s, t) {
  const st = stateAt(t), sy = sg(s);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 6]] };
  const X = bodyX([st.px, st.py, 0], hips, []);
  const S = X.shoulder(s);
  const wLocal = [sy * 0.11 + 0.06 * st.swing, -0.34, 0.14 + 0.05 * sy * st.swing];
  const W = add(S, wLocal);
  return {
    wrist: W.map(v => +v.toFixed(5)),
    pole: add(S, [sy * 0.14 + 0.03 * st.swing, -0.20, -0.14]).map(v => +v.toFixed(5)),
  };
}

const armHand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => handAt(s, t).wrist,
  finger: [0.05, -0.82, 0.56],
  normal: [-sg(s), 0, 0],
  pole: t => handAt(s, t).pole,
});

const foot = (s, isL) => ({
  mode: 'floor',
  at: t => { const st = stateAt(t); return [+(isL ? st.lx : st.rx).toFixed(5), 0]; },
  heading: sg(s) * 8,
  pitch: t => { const st = stateAt(t); return +(isL ? st.lPitch : st.rPitch).toFixed(2); },
  lift: t => { const st = stateAt(t); return +((isL ? st.ly : st.ry) - ANKLE_Y).toFixed(4); },
  pole: t => { const st = stateAt(t); return [+((isL ? st.lx : st.rx) + sg(s) * 0.25).toFixed(4), 0.48, 0.85]; },
});

const P = build(DUR, {
  pelvis: t => { const st = stateAt(t); return [+st.px.toFixed(5), +st.py.toFixed(5), 0]; },
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 6]] },
  chest: { waist: [[[1, 0, 0], 2]] },
  hands: { left: armHand('left'), right: armHand('right') },
  feet: { left: foot('left', true), right: foot('right', false) },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { groove: t => (t % 1.5) / 1.5 });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-step-touch',
  name: '侧点步律动',
  nameEn: 'Step-Touch Groove',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['calves', 'glute-med', 'quadriceps'], side: 'both', pulseTrack: 'groove', pulseBase: 0.3 },
  camera: { dir: [0.05, 0.16, 1], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 0.7, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 780, cx: 512, cy: 520 },
  stillAt: 0.7,
  props: [],
  keyFrames: [0.6, 1.4, 2.1, 2.9],
  qa: { pins: [], straight: [], allowContact: [] },
};
