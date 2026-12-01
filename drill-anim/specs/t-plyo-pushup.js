// t-plyo-pushup 爆发推（离地俯卧撑）(plyometric push-up, hands leave the floor) · b-boy r1 batch 3 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-plyo-pushup.md.
// High plank of serratus-A (hands under the shoulders, body one straight line, toes planted). Lower under control, then push hard
// from the bottom so the hands leave the mat for a moment, land with soft bent elbows and sink straight into the next rep. The power
// for airflare / 1990 entries. 6 s loop = 2 reps of 3 s: 0.0-0.3 top, 0.3-1.0 lower, 1.0-1.6 push, 1.6-2.3 flight and catch,
// 2.3-3.0 straighten to the top.
// Flight: each hand blends from its floor pin to a free target AIR above the same spot (palm flat, same finger direction), with
// keepReach 1 so the arm-length constraint stays on and the whole body is carried up by the push. Round 1 used free hands without
// keepReach (the body floated 10 cm, wrists clamped); round 2 raised floor hands by `clear`, which floor hands ignore.
// Frame of serratus-A: head -X, body faces the floor, body left +Z. Solver: px, py, h0 keep the legs straight and the elbows on the
// elbow track; the feet stay planted.
import { build, keys } from '../lib/home-anim.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
// AIR 8 cm: at 5 cm (51 mm measured) the flight barely read in the side view without a ground shadow
const DUR = 6, REP = 3, HZ = 0.19, FX = 1.21, FZ = 0.10, MAT = 0.006, AIR = 0.08;
const k = t => ((t % REP) + REP) % REP;
// elbow angle per rep: top 178, bottom 100, push to straight at 1.6 s, slightly bent at the catch (150), back to 178
const elbowK = keys([[0, 178], [0.3, 178], [1.0, 100], [1.6, 178], [2.3, 150], [3.0 - 1e-3, 178]], REP);
// flight 0..1..0 between 1.6 and 2.3 s (hands off the mat), peak at 1.95 s
const flight = t => { const u = k(t); return u > 1.6 && u < 2.3 ? Math.sin(Math.PI * (u - 1.6) / 0.7) : 0; };
const airW = t => { const u = k(t); return u > 1.55 && u < 2.35 ? Math.min(1, Math.min(u - 1.55, 2.35 - u) / 0.05) : 0; };
const PALM_Y = 0.031;   // hub / V5 wrist height with the palm flat on the mat (round 2 measure)
const floorHand = (z, side) => ({ mode: 'floor', at: [0, z], finger: [-1, Math.sign(z) * 0.08], poleUp: [side === 'right' ? -0.30 : 0.30, 0.95, 0.10] });
const airHand = (z, side) => ({ mode: 'free', frame: 'world', wrist: t => [0, +(PALM_Y + AIR * flight(t)).toFixed(4), z],
  finger: [-0.9968, 0, Math.sign(z) * 0.0797], normal: [0, -1, 0], poleUp: [side === 'right' ? -0.30 : 0.30, 0.95, 0.10] });
const hand = (z, side) => ({ plant: floorHand(z, side), free: airHand(z, side), w: t => +airW(t).toFixed(4), keepReach: 1 });
const P = build(DUR, {
  pelvis: [0.42, 0.40, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -17]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  shoulders: { shift: [0, 0, 0] },
  hands: { right: hand(-HZ, 'right'), left: hand(HZ, 'left') },
  feet: { right: { mode: 'floor', at: [FX, -FZ], heading: -90, pitch: 64, lift: MAT }, left: { mode: 'floor', at: [FX, FZ], heading: -90, pitch: 64, lift: MAT } },
  constraints: [
    { type: 'reach', limb: 'rightArm', angle: t => +elbowK(k(t)).toFixed(3), weight: 4 }, { type: 'reach', limb: 'leftArm', angle: t => +elbowK(k(t)).toFixed(3), weight: 4 },
    { type: 'reach', limb: 'rightLeg', angle: 178 }, { type: 'reach', limb: 'leftLeg', angle: 178 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.08 }, { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.08 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.0, weight: 0.08 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
}, { push: t => { const u = k(t); return u > 1.0 && u < 2.3 ? 1 : 0; } });
export default {
  id: 't-plyo-pushup', name: '爆发推（离地俯卧撑）', nameEn: 'Plyometric Push-Up',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'triceps'], side: 'both', pulseTrack: 'push', pulseBase: 0.3 },
  camera: { dir: [-0.4, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.14, k: 0.8, drift: 0, at: 1.95, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  stillAt: 1.95,
  shadow: { joints: ['rightPalm', 'leftPalm', 'rightToe', 'leftToe', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, MAT] }],
  keyFrames: [0.15, 1.0, 1.95],
  qa: {
    pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'handR', when: 'params.push<0.5' }, { c: 'handL', when: 'params.push<0.5' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
    allowContact: ['upperArmR|torso', 'upperArmL|torso'],
  },
  neckRelief: { ...STATUS, batch: 3, series: 'bboy' },
};
