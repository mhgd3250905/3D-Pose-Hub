// h-supine-band-march 仰卧套脚弹力带交替提膝 (supine mini-band march) · fitness-b9 (Hark, 2026-12-04, branch qua/fitness-b9-hark).
// Supine on the mat, knees bent and both feet flat on the floor (feet-planted start: steadier than a 90/90 tabletop start, the
// heels, sacrum, shoulders and head stay on the floor), a mini loop band round both feet at the arch / forefoot; arms long by the
// sides, palms flat on the floor; head on the floor, neck neutral. One knee lifts toward the chest while the other foot stays
// planted and holds against the band, pause, lower; then the other side. 2 reps (right, left) in 8 s, last frame = first frame.
// Body = main h-supine-cross-knee-press (_home-armfix-r1 build, supine frame: head -X, face +Y, body left = -Z): its right
// fingertips floor hand is mirrored to the left side, and its right-knee lift (foot 0.167 m toward the hips, up 0.513 m, pitch -9)
// is used for both legs in turn. Band = two `band` props (drill-anim/page/props.js, as glute-max-B's loop band round the ankles)
// between the two foot bones at the arch, marked required so the renderer keeps them with the exercise mat off.
// Round 2: round 1 (hands at x 0.04, upperArmTwist 60, feet floor 0.006, waist 1.2) read elbows 140, V5 elbow pinch 0.814,
// feet 6 mm and head 9.9 mm above the mat. Hands moved toward the feet (HX 0.07, elbows 177.7), upperArmTwist 60 -> 23 (V5 elbow
// twist 37-39 -> <= 1.5 deg, V5 pinch 0.851 / hub 0.997), feet floor 0 (0 mm), chest roll 1.8 (head 4.1 mm, torso -4.8 mm).
import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
export const CAL = { X0: 0.50, Z0: 0.113, BACK: 0.167, LIFT: 0.513, PITCH: -9, HX: 0.07, UAT: 23, ETW: 15, BAND_Y: 0.09, BAND_Z: 0.028, FLOOR: 0, WAIST: 1.8 };
// per rep 4 s: 0.3 still, 1.2 lift, 0.6 hold, 1.2 lower, 0.7 still
const liftR = keys([[0, 0], [0.3, 0], [1.5, 1], [2.1, 1], [3.3, 0], [4.3, 0], [8, 0]], duration);
const liftL = keys([[0, 0], [4.3, 0], [5.5, 1], [6.1, 1], [7.3, 0], [8, 0]], duration);
const hand = side => {
  const s = side === 'right' ? 1 : -1;
  return { mode: 'fingertips', at: [CAL.HX, s * 0.255], finger: [1, 0, s * 0.07], normal: [0, -1, 0], clear: 0.0067,
    poleUp: [-0.35, 1.1, -s * 0.1], upperArmTwist: -s * CAL.UAT, elbowTwist: -s * CAL.ETW };
};
const foot = (side, lift) => {
  const s = side === 'right' ? 1 : -1;
  return { mode: 'floor', at: t => [CAL.X0 - CAL.BACK * lift(t), s * CAL.Z0 - (side === 'right' ? 0.011 : 0)], floor: CAL.FLOOR, heading: 90,
    pitch: t => CAL.PITCH * lift(t), lift: t => CAL.LIFT * lift(t), poleLow: [-s * 0.10, 1.02, 0.73] };
};
const motion = build(duration, {
  pelvis: [0, 0.113, 0], hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], CAL.WAIST]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left', liftL), right: foot('right', liftR) },
  constraints: [], solve: { vars: [], reg: {} },
}, { liftR, liftL, lift: t => Math.max(liftR(t), liftL(t)) });
const strand = z => ({ type: 'band', required: true, from: { bone: 'rightFoot', offset: [0, CAL.BAND_Y, z] },
  to: { bone: 'leftFoot', offset: [0, CAL.BAND_Y, z] }, r: 0.007, sag: 0, colour: '#7a4a32' });
export default {
  id: 'h-supine-band-march', name: '仰卧套脚弹力带交替提膝', nameEn: 'Supine Mini-Band March',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-flexors', 'abs'], side: 'both', pulseTrack: 'lift', pulseBase: 0.25 },
  camera: { dir: [-0.32, 0.6, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.12, k: 1, drift: 0, at: 1.8 },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 525 },
  props: [{ type: 'mat', at: [0.01, 0, 0], size: [1.65, 0.78, 0.006] }, strand(CAL.BAND_Z), strand(-CAL.BAND_Z)],
  keyFrames: [0, 1.5, 1.8, 5.5, 5.8], stillAt: 1.8,
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' },
    { c: 'footL', when: 'params.liftL<0.001' }, { c: 'footR', when: 'params.liftR<0.001' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
