// h-supine-alternating-leg-lower 仰卧交替直腿下放 · antigravity/fitness-b11-anti
// Supine on mat (-X head, +Y up, -Z left), lower back pressed flat against mat, hands planted beside hips.
// Both straight legs (knee >= 172 deg) start vertical (88 deg); alternate lowering one straight leg to ~5 cm above mat and raising back while the other leg stays vertical (8.5 s / 255 f, 0.45 s static neutral head/tail).
import { build, leg, r4, sg } from './_home-armfix-r1.mjs';
import { ez, add, rotV } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 8.5;
const axisX = [1, 0, 0], axisZ = [0, 0, 1];

// Pelvis tucked -8 deg, upper waist +6 deg -> lower back rests flat onto mat at 0..+4 mm
const hipPitch = -8.0, waistPitch = 6.0;
const HIPS = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[axisZ, hipPitch]] };

// Right leg lowers first half (0.45..4.05 s), left leg lowers second half (4.45..8.05 s)
function lowerAmt(side, t) {
  if (side === 'right') {
    if (t < 0.45 || t >= 4.05) return 0;
    if (t < 2.05) return ez((t - 0.45) / 1.60);
    if (t < 2.45) return 1;
    return 1 - ez((t - 2.45) / 1.60);
  }
  if (t < 4.45 || t >= 8.05) return 0;
  if (t < 6.05) return ez((t - 4.45) / 1.60);
  if (t < 6.45) return 1;
  return 1 - ez((t - 6.45) / 1.60);
}

// World elevation above mat: 88 deg vertical -> 2.5 deg (~5 cm heel clearance above mat, calibrated in check.mjs)
const TOP_ELEV = 88.0, LOW_ELEV = 2.5;
const elevDeg = (side, t) => TOP_ELEV - (TOP_ELEV - LOW_ELEV) * lowerAmt(side, t);
// At hipPitch = -8 (world +Z rot), -Y_rest tilts DOWN -8 deg, so thighFront = elevDeg - hipPitch = elevDeg + 8 deg
const thighRestPitch = (side, t) => elevDeg(side, t) - hipPitch;

const lowerFoot = side => ({
  mode: 'free', frame: 'hips',
  ankle: t => {
    const tf = thighRestPitch(side, t);
    const { hip, ankle } = leg(side, tf, 4); // straight knee ~175 deg (>= 172 deg)
    const rel = [ankle[0] - hip[0], ankle[1] - hip[1], ankle[2] - hip[2]];
    // tiny 1.5 deg lateral abduction keeps thighs/calves cleanly separated when passing
    const r = rotV(rel, [0, 0, 1], sg(side) * 1.5);
    return r4(add(hip, r));
  },
  // frame:'hips' applies rot in world axes on top of hips (toes=+Y, head=-X), so +Z rotation pitches toes smoothly from +Y (low) to -X (vertical)
  rot: [
    [[0, 0, 1], t => elevDeg(side, t) - 8],
  ],
  poleLow: [sg(side) * 0.14, 0.55, 0.90],
});

const matHand = side => ({
  mode: 'floor',
  at: [0.04, -sg(side) * 0.25],
  finger: [1, 0],
  poleUp: [-sg(side) * 0.18, 0.95, 0.15],
});

const P = build(DUR, {
  pelvis: [0.0, 0.116, 0],
  hips: HIPS,
  chest: { waist: [[axisZ, waistPitch]] },
  hands: { left: matHand('left'), right: matHand('right') },
  feet: { left: lowerFoot('left'), right: lowerFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { effort: t => 0.4 + 0.6 * Math.max(lowerAmt('right', t), lowerAmt('left', t)) });

export default {
  id: 'h-supine-alternating-leg-lower',
  name: '仰卧交替直腿下放',
  nameEn: 'Supine Alternating Straight-Leg Lowering',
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
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.35 },
  camera: {
    dir: [0.62, 0.42, 0.92],
    fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.15, k: 0.90, drift: 0, at: 2.25, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  props: [{ type: 'mat', at: [0.08, 0, 0], size: [1.95, 0.80, 0.006] }],
  stillAt: 2.25,
  keyFrames: [0, 2.25, 4.25, 6.25],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};
