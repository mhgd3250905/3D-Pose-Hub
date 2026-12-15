import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const phase = frames => keys(frames, duration);
const leftLift = phase([[0,0],[0.85,0],[1.45,1],[2.12,1],[2.70,0],[3.10,0]]);
const rightLift = phase([[0,0],[4.85,0],[5.45,1],[6.12,1],[6.70,0],[7.10,0]]);
const transfer = phase([[0,0],[0.18,0],[0.82,1],[2.78,1],[3.48,0],[4.18,0],[4.82,-1],[6.78,-1],[7.48,0]]);
const effort = t => Math.max(leftLift(t), rightLift(t));

function hand(side) {
  const sign = side === 'right' ? 1 : -1;
  const z = 0.193 * sign;
  const finger = [-1, 0, 0];
  const floor = { mode: 'free', frame:'world', wrist: [.034,sign===1 ? .02915 : .02988,z],finger,normal:[0,-1,0],relax:0,
    pole: [.27,.27,z+.085*sign] };
  return {
    plant: floor,
    // Keep the lifting arm long as the palm travels toward the head and slightly outward.
    free: { mode: 'free', frame: 'world', relativeToPlant: true, wrist: [-0.160, 0.070, 0.040 * sign],
      finger, normal: [0, -1, 0], pole: floor.pole },
    upperArmTwist:-50*sign, elbowTwist:-81*sign,
    keepReach: 1,
    w: side === 'right' ? rightLift : leftLift,
  };
}
function heel(side) {
  const sign = side === 'right' ? 1 : -1;
  return { mode:'free',frame:'world',ankle:[1.245,.0801,sign*.205],
    rot:[[[0,1,0],90-7*sign],[[0,0,1],62]],pole:[.84,.66,sign*.18] };
}

const motion = build(duration, {
  pelvis: t => [0.43, 0.391, 0.075 * transfer(t)],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -19], [[0, 1, 0], t => -4 * transfer(t)]] },
  chest: { body: [[[1, 0, 0], t => -4 * transfer(t)]]},
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: heel('left'), right: heel('right') },
  constraints: [
    { type: 'reach', limb: 'leftArm', angle: t => 171 - 13 * leftLift(t) },
    { type: 'reach', limb: 'rightArm', angle: t => 171 - 13 * rightLift(t) },
    { type: 'reach', limb: 'leftLeg', angle: 171 },
    { type: 'reach', limb: 'rightLeg', angle: 171 },
  ],
  solve: { vars: ['px', 'py', 'h0', 'h1', 'b0'], reg: { px: 8, py: 8, h0: 0.5, h1: 0.18, b0: 0.20 } },
}, { effort });

export default {
  id:'t-reverse-plank-hand-switch-r3', revisionOf:'t-reverse-plank-hand-switch',reviewed:false,userAccepted:false,releaseEligible:false, name: '直腿后撑交替抬手', nameEn: 'Reverse Plank Alternating Hand Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 16 },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['deltoids', 'serratus'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [-0.5,0.25,1], fit: ['head','leftPalm','rightPalm','leftToe','rightToe','pelvis'],
    pad: 0.15, k: 1, at: 1.75, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 530 },
  props: [],
  stillAt: 1.75, keyFrames: [0,0.82,1.45,2.12,2.78,3.48,4.82,5.45,6.12,6.78,7.48,8],
  qa: { pins: ['footL','footR'].map(c => ({ c, when: 'always' })), straight: [], allowContact: [] },
};
