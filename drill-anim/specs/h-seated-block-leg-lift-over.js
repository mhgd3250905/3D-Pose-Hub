// h-seated-block-leg-lift-over 坐姿直腿越砖 · antigravity/fitness-b7-anti
// Long-seated upright on mat, hands brace lightly beside/behind hips, left leg straight & grounded. Yoga block stands outside right thigh/calf (x=-0.26, height 0.14).
// Right straight leg lifts cleanly over block -> taps mat outside (x=-0.42) -> lifts back over block -> returns to start (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, reach, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const STANCE_R = reach(TH, SH, 176.5);
const HIP_Y = 0.0875;
const hipsFixed = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -17]] };
const waistFixed = [[[1, 0, 0], 3]]; // upright seated chest (-14 deg) with grounded sit-bones
const b0 = bodyX([0, 0, 0], hipsFixed, waistFixed);
const pelPos = [0, +(HIP_Y - b0.hip('left')[1]).toFixed(5), 0];
const X0 = bodyX(pelPos, hipsFixed, waistFixed);
const Hl0 = X0.hip('left'), Hr0 = X0.hip('right');

// Left stationary straight leg resting flat along +Z
const ANK_L_Y = 0.090, ANK_L_X = 0.095;
const ANK_L_Z = +(Hl0[2] + Math.sqrt(STANCE_R * STANCE_R - (ANK_L_X - Hl0[0]) ** 2 - (ANK_L_Y - Hl0[1]) ** 2)).toFixed(5);

// Right straight leg sweeps cleanly over block at x=-0.24 (top y=0.12, size [0.08, 0.16, 0.12], z=[0.52,0.68])
function sweepAt(t) {
  let u = 0; // 0 = inside (-0.095), 1 = outside (-0.52)
  if (t < 0.20) u = 0;
  else if (t < 2.55) u = ez((t - 0.20) / 2.35);
  else if (t < 3.35) u = 1;
  else if (t < 5.75) u = 1 - ez((t - 3.35) / 2.40);
  else u = 0;
  const lift = Math.sin(Math.PI * u); // peaks at 1.0 when directly over block center
  const x = lerp(-0.095, -0.52, u);
  const y = 0.090 + 0.215 * lift; // apex y = 0.305 -> > 110 mm clearance over 0.12 m block top!
  const z = Hr0[2] + Math.sqrt(Math.max(0.01, STANCE_R * STANCE_R - (x - Hr0[0]) ** 2 - (y - Hr0[1]) ** 2));
  return { x, y, z, u, lift };
}

const braceHand = s => ({
  mode: 'floor',
  at: [sg(s) * 0.20, -0.14],
  finger: [sg(s) * 0.45, -0.89],
  pole: [sg(s) * 0.27, 0.30, -0.35],
});

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: waistFixed },
  shoulders: { shift: [0, -0.026, 0] },
  hands: { left: braceHand('left'), right: braceHand('right') },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: [ANK_L_X, ANK_L_Y, ANK_L_Z], rot: [[[1, 0, 0], -68]], pole: [ANK_L_X, 0.85, 0.45] },
    right: {
      mode: 'free', frame: 'world',
      ankle: t => { const st = sweepAt(t); return [+st.x.toFixed(5), +st.y.toFixed(5), +st.z.toFixed(5)]; },
      rot: [[[1, 0, 0], -68], [[0, 0, 1], t => +(-16 * sweepAt(t).u).toFixed(2)]],
      pole: t => { const st = sweepAt(t); return [+st.x.toFixed(4), 0.90, 0.45]; },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sweep: t => sweepAt(t).lift });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-seated-block-leg-lift-over',
  name: '坐姿直腿越砖',
  nameEn: 'Seated Straight-Leg Lift-Over',
  sourceBatch: 'fitness-b7-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['hip-flexors', 'quadriceps'], side: 'right', pulseTrack: 'sweep', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.36, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 1.6,
  props: [
    { type: 'mat', at: [-0.14, 0, 0.30], size: [0.96, 1.55, 0.006], yaw: 0 },
    { type: 'mat', block: true, at: [-0.24, 0.12, 0.60], size: [0.08, 0.16, 0.12], colour: '#3f5e84', edgeColour: '#2c435f' },
  ],
  keyFrames: [0.0, 1.5, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
