// h-prone-y-raise 俯卧 Y 字举臂 · antigravity/fitness-b11-anti
// Lying face down on mat (+X head, -Y face/front, -Z left), chest & forehead resting on mat, neutral neck.
// Both straight arms reach overhead in a Y (~40 deg from head line), thumbs pointing up toward ceiling, lift cleanly off mat, pause, and lower (6.5 s / 195 f, 0.50 s static neutral head/tail).
import { build, sg, r4, REST, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, reach, add, sub, mul, dot, nrm, cross } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.5;
const ARM = reach(UA, FA, 174.5);
const R_LEG = reach(TH, SH, 175.0);
const OPEN = 40; // Y angle out from head line (deg)
const REST_E = -5.0, LIFT_E = 11.5; // rest cleanly on mat (+2..+4 mm) -> clear lift ~17 cm off mat
const DEP = 0.012, RET = 0.010;

function liftP(t) {
  if (t < 0.50) return 0;
  if (t < 2.20) return ez((t - 0.50) / 1.70);
  if (t < 3.15) return 1;
  if (t < 5.35) return 1 - ez((t - 3.15) / 2.20);
  return 0;
}

const shiftAt = t => [0, -DEP * liftP(t), -RET * liftP(t)]; // down toward feet & back toward ceiling

function arm(side, t) {
  const l = liftP(t);
  const S = add(REST.shoulder(side), shiftAt(t));
  const a = OPEN * DEG;
  const e = (REST_E + (LIFT_E - REST_E) * l) * DEG;
  const d0 = [sg(side) * Math.sin(a), Math.cos(a), 0];
  const d = nrm(add(mul(d0, Math.cos(e)), mul([0, 0, -1], Math.sin(e)))); // -Z_rest = ceiling (+Y world)
  const up = nrm(sub([0, 0, -1], mul(d, dot(d, [0, 0, -1])))); // thumb direction toward ceiling
  const n = mul(cross(d, up), sg(side)); // palm faces midline -> thumb points straight up toward ceiling
  const pole = add(add(S, mul(d, 0.26)), add(mul(up, -0.18), [sg(side) * 0.24, 0, 0])); // outward-down hinge plane aligns natural thumbs-up forearm without twist
  return { wrist: add(S, mul(d, ARM)), finger: d, normal: n, pole };
}

const hand = side => ({
  mode: 'free', frame: 'chest',
  wrist: t => r4(arm(side, t).wrist),
  finger: t => r4(arm(side, t).finger),
  normal: t => r4(arm(side, t).normal),
  poleUp: t => r4(arm(side, t).pole),
});

const proneFoot = side => {
  const h = REST.hip(side);
  // keep exact length R_LEG so straight knee stays ~175 deg (0 solver warnings) while resting shins & tops of feet cleanly on mat
  const dz = 0.125;
  const dy = -Math.sqrt(R_LEG * R_LEG - dz * dz);
  const a = r4([h[0], h[1] + dy, h[2] + dz]);
  return {
    mode: 'free', frame: 'hips',
    ankle: a,
    rot: [[[0, 0, 1], -80]],
    poleLow: [sg(side) * 0.09, 0.5, -0.6],
  };
};

const P = build(DUR, {
  pelvis: [-0.45, 0.150, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], -2.2]] }, // neutral spine so chest & forehead both rest comfortably on mat
  shoulders: { shift: t => r4(shiftAt(t)) },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: proneFoot('left'), right: proneFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: liftP });

export default {
  id: 'h-prone-y-raise',
  name: '俯卧 Y 字举臂',
  nameEn: 'Prone Y Raise',
  modelProfile: 'training-human-v2plus',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true, groundShadow: false },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['trapezius', 'scapular', 'deltoids'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: {
    dir: [-0.35, 0.72, 0.65],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'],
    pad: 0.14, k: 0.92, drift: 0, at: 2.65, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 2.65,
  props: [{ type: 'mat', at: [-0.28, 0, 0], size: [2.15, 0.80, 0.006] }],
  keyFrames: [0, 1.35, 2.65, 6.4667],
  qa: {
    pins: [],
    straight: [{ j: 'elbow.left', min: 170 }, { j: 'elbow.right', min: 170 }],
    allowContact: ['thighL|thighR', 'shinL|shinR'],
  },
};
