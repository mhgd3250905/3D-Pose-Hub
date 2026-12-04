// h-supine-scissor-kick 仰卧直腿剪刀交叉 · antigravity/fitness-b10-anti
// Supine on mat (-X head, +Y up, -Z left), lower back pressed flat against mat, hands planted beside hips.
// Straight legs (knee >= 172 deg) hover 30-45 deg above mat and crisscross horizontally & vertically in clean quadrature without thigh/calf clipping (6.0 s, f179 == f0).
import { build, leg, r4, sg } from './_home-armfix-r1.mjs';
import { add, mul, rotV, REST, TH, SH } from './_fb4a-body.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const CYCLE = 2.0; // 3 full crisscross cycles in 6.0 s
const axisX = [1, 0, 0], axisZ = [0, 0, 1];

// Pelvis slightly tucked (-8 deg) while upper waist counter-extends (+6 deg) so lower back rests solidly onto mat at 0..+4 mm
const hipPitch = -8.0, waistPitch = 6.0;
const HIPS = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[axisZ, hipPitch]] };

// Quadrature scissor path: phi = 2*PI*t/2
// - Elevation: 37.5 +- 7.5 deg -> [30.0, 45.0] deg clearly above mat (left-over-right at phi=0, right-over-left at phi=PI)
// - Cross width: cos(2*phi) -> +1 (crossed past midline) when vertical diff is max (15 deg), -1 (wide V) when heights meet (37.5 deg)
const elevDeg = (side, t) => {
  const phi = 2 * Math.PI * t / CYCLE;
  return 37.5 + sg(side) * 7.5 * Math.cos(phi);
};
// Lateral yaw angle (deg) around REST thigh: positive X in REST = body left = world -Z
const abductDeg = (side, t) => {
  const phi = 2 * Math.PI * t / CYCLE;
  const cross = Math.cos(2 * phi);
  // cross = +1 -> crossed slightly past midline (-sg * 7 deg); cross = -1 -> wide open (+sg * 10 deg)
  return sg(side) * (1.5 - 8.5 * cross);
};

// Base thigh angle in supine REST frame (where legs point toward +feet = -Y in REST):
// At hipPitch = -8 (world +Z rot), -Y_rest tilts DOWN -8 deg below horizontal, so world elev = thighFront + hipPitch.
// Therefore thighFront = elevDeg - hipPitch = elevDeg + 8 deg.
const thighRestPitch = (side, t) => elevDeg(side, t) - hipPitch;

const scissorFoot = side => ({
  mode: 'free', frame: 'hips',
  ankle: t => {
    const tf = thighRestPitch(side, t);
    const abd = abductDeg(side, t);
    // straight knee 176 deg (4 deg flexion), then abduct/adduct laterally around hip joint in REST XY plane
    const { hip, ankle } = leg(side, tf, 4);
    const rel = [ankle[0] - hip[0], ankle[1] - hip[1], ankle[2] - hip[2]];
    const r = rotV(rel, [0, 0, 1], abd);
    return r4(add(hip, r));
  },
  rot: [
    [axisX, t => -thighRestPitch(side, t) + 12],
    [axisZ, t => -abductDeg(side, t)],
  ],
  poleLow: [sg(side) * 0.14, 0.55, 0.90],
});

// Palms resting beside hips on the mat (chest/world coordinates)
const matHand = side => ({
  mode: 'floor',
  at: [0.05, -sg(side) * 0.24],
  finger: [1, 0], // fingers toward feet (+X)
  poleUp: [-sg(side) * 0.18, 0.95, 0.15],
});

const P = build(DUR, {
  pelvis: [0.0, 0.116, 0],
  hips: HIPS,
  chest: { waist: [[axisZ, waistPitch]] },
  hands: { left: matHand('left'), right: matHand('right') },
  feet: { left: scissorFoot('left'), right: scissorFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { effort: t => 0.7 + 0.3 * Math.cos(2 * Math.PI * t / CYCLE) ** 2 });

export default {
  id: 'h-supine-scissor-kick',
  name: '仰卧直腿剪刀交叉',
  nameEn: 'Supine Scissor Kicks',
  modelProfile: 'training-human-v2plus-hands-native',
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 },
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 4, scapulaShift: true, groundShadow: false },
  v5r2: { hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.4 },
  camera: {
    dir: [0.78, 0.56, 0.86],
    fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.15, k: 0.90, drift: 0, at: 0.0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  props: [{ type: 'mat', at: [0.08, 0, 0], size: [1.95, 0.80, 0.006] }],
  stillAt: 0.0,
  keyFrames: [0, 0.5, 1.0, 1.5],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};
