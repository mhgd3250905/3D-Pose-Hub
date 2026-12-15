import {oneArm} from './t-one-arm-reverse-plank-hip-lift-r2.js';

export default {
  id: 't-one-arm-reverse-plank-hold-r2', revisionOf:'t-one-arm-reverse-plank-hold',
  name: '单手直腿后撑保持',
  nameEn: 'Single-Arm Reverse Plank Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  ...oneArm(true), alignBendPlanes:true, breath:0,
  reviewed:false,userAccepted:false,releaseEligible:false,
  highlight: { groups: ['deltoids', 'glutes', 'obliques'], side: 'right', pulseTrack: 'effort', pulseBase: 0.28 },
  camera: {
    dir: [-0.38, 0.30, -1], fit: ['head','pelvis','leftPalm','rightPalm','leftToe','rightToe'],
    pad: 0.14, k: 1, at: 3.7, drift: 0,
  },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  props: [], stillAt: 3.7, keyFrames: [0, 0.65, 1.37, 2.1, 3.7, 5.65, 6.47, 7.30, 8],
  qa: { pins: ['handR','footL','footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'elbow.right', min: 168 }, { j: 'knee.right', min: 165 }, { j: 'knee.left', min: 165 }], allowContact: [] },
};
