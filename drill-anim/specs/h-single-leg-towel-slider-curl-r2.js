import { add, build, keys, leg, REST, restToWorld, sub } from './_home-armfix-r1.mjs';

const duration = 8;
const slide = keys([[0, 0], [0.70, 0], [3.05, 1], [3.55, 1], [6.30, 0]], duration);
const bridgeAngle = t => 41 - 21 * slide(t);
const upperAngle = t => 13.5 - 4 * slide(t);
const waistAngle = t => upperAngle(t) - bridgeAngle(t);
const supine = angle => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], angle]] });
const towelHeight = 0.006;
const idleLeg = leg('left', 68, 90);

// The shoulders stay fixed as the hips ease down slightly with the outgoing heel.
// The pelvis stays above the floor and level from left to right.
const shoulderCenter = [-0.468, 0.0955, 0];
const waistOffset = sub(REST.waist, REST.pelvis);
const shoulderOffset = sub(REST.shoulderCenter, REST.waist);
const pelvis = t => sub(shoulderCenter, add(
  restToWorld(supine(bridgeAngle(t)), waistOffset),
  restToWorld(supine(bridgeAngle(t) + waistAngle(t)), shoulderOffset),
));

const motion = build(duration, {
  pelvis,
  hips: supine(bridgeAngle),
  chest: { waist: [[[0, 0, 1], waistAngle]] },
  hands: {
    left: { mode: 'floor', at: [-0.014, -0.265], finger: [1, -0.05],
      poleUp: [0.35, 1.1, -0.1], upperArmTwist: 60, elbowTwist: 15 },
    right: { mode: 'floor', at: [-0.014, 0.265], finger: [1, 0.05],
      poleUp: [-0.35, 1.1, -0.1], upperArmTwist: -60, elbowTwist: -15 },
  },
  feet: {
    right: { mode: 'floor', at: t => [0.500 + 0.265 * slide(t), 0.110], heading: 90,
      pitch: t => -13 - 34 * slide(t), floor: towelHeight, pole: [0.34, 0.60, 0.099] },
    left: { mode: 'free', frame: 'hips', ankle: idleLeg.ankle, poleLow: idleLeg.knee,
      rot: [[[0, 0, -1], 22]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide });

export default {
  id: 'h-single-leg-towel-slider-curl',
  name: '单腿毛巾滑行腿弯举',
  nameEn: 'Single-Leg Towel Slider Curl',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 30 },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hamstrings', 'glute-max'], side: 'right', pulseTrack: 'slide', pulseBase: 0.32 },
  camera: { dir: [0.14, 0.32, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.16, k: 1, at: 0.35, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 812, cx: 510, cy: 535 },
  // The short cloth uses the existing flat mat prop, locked to floor height.
  props: [{ type: 'mat', required: true, role: 'folded-towel', attach: 'rightFoot', flat: true,
    floorY: towelHeight, offset: [0, -0.075, -0.040], size: [0.22, 0.18, towelHeight],
    colour: '#40817f', edgeColour: '#2b5b61' }],
  stillAt: 0.35, keyFrames: [0, 0.70, 1.87, 3.05, 3.35, 3.55, 4.93, 6.30, 8],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: [] },
};
