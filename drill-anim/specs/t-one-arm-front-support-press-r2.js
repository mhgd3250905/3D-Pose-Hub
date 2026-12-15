import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const press = keys([[0, 1], [0.7, 1], [2.1, -1], [2.35, -1], [3.65, 1],
  [4.7, 1], [6.1, -1], [6.35, -1], [7.65, 1]], duration);
const hand = { mode: 'floor', at: [0, 0.095], finger: [1, -0.08], pole: [-0.23, 0.21, 0.21] };
const toes = side => ({ mode: 'floor', at: [side === 1 ? -1.24 : -1.226, side * 0.202], heading: 90 + side * -4, pitch: 65 });

const motion = build(duration, {
  pelvis: [-0.48, 0.42, 0.04],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 15], [[1, 0, 0], 4]] },
  // Only the support scapula moves relative to the rigid torso. The two feet and
  // palm stay planted; the body rises as one lever instead of bending at the waist.
  shoulders: { right: t => [0, 0, 0.024 * press(t)] },
  hands: { right: hand,
    left: { mode: 'free', frame: 'chest', wrist: [0.08, 1.30, 0.19],
      finger: [-1, 0.11, -0.07], normal: [0, -0.10, -1], poleUp: [0.45, 1.26, 0.21] },
  },
  feet: { right: toes(1), left: toes(-1) },
  constraints: [
    { type: 'reach', limb: 'rightArm', angle: 173 },
    { type: 'reach', limb: 'rightLeg', angle: 175 },
    { type: 'reach', limb: 'leftLeg', angle: 175 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.22 },
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.22 },
    { type: 'point', at: [-0.187907, 1.370247, -0.004196], axis: [1, 0, 0], value: -0.04, weight: 0.18 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.05 } },
}, { effort: t => (press(t) + 1) / 2 });

const s = {
  id: 't-one-arm-front-support-press', name: '单手前撑下沉再推起', nameEn: 'Single-Arm Front Support Press',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, solveShoulders: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['serratus', 'abs'], side: 'right', pulseTrack: 'effort', pulseBase: 0.28 },
  camera: { dir: [0.22, 0.22, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.14, k: 1, at: 0.35, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  props: [], stillAt: 0.35, keyFrames: [0, 0.7, 1.4, 2.1, 2.35, 3.1, 3.65, 4.7, 6.1, 7.65, 8],
  qa: { pins: ['handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'elbow.right', min: 169 }, { j: 'knee.right', min: 164 }, { j: 'knee.left', min: 164 }],
    allowContact: [] },
};
s.id='t-one-arm-front-support-press-r2';s.revisionOf='t-one-arm-front-support-press';s.alignBendPlanes=true;
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-71.2],[240,-71.2]],"right":[[0,-81.2],[240,-81.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
