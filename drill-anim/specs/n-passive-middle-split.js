import { build, DEG, keys, lerp, r4, REST, sg } from '../lib/home-anim.mjs';
import { restPtW } from '../lib/ss-geo.mjs';

const duration = 5.5;
const opening = keys([[0, 0], [0.27, 0], [1.93, 1], [3.47, 1], [5.13, 0]], duration);
const hipPitch = t => lerp(10, 21, opening(t));
const pelvis = t => r4([0, lerp(0.141, 0.127, opening(t)), 0.036 * opening(t)]);
const legHeading = t => lerp(52, 76, opening(t));
const axes = { up: [0, 1, 0], front: [0, 0, 1] };

// Keep the knee a little short of lockout while both heels slide. The native
// floor mode determines exact ankle height from the pitched shoe geometry.
// Lengths from the armfix-r2 / V5 replay, in metres. The legacy analytic
// rest model uses a shorter thigh and would bend the rendered knees.
const thighLength = 0.40974;
const shinLength = 0.41677;
const kneeAngle = 174 * DEG;
const legReach = Math.sqrt(thighLength ** 2 + shinLength ** 2 - 2 * thighLength * shinLength * Math.cos(kneeAngle));
const heelPlane = 0.002;
const heelUpAnkleEstimate = 0.06315;

function ankleXZ(side, t) {
  const hip = restPtW({ ...axes, rot: [[[1, 0, 0], hipPitch(t)]] }, pelvis(t), REST.hip(side));
  const vertical = heelUpAnkleEstimate + heelPlane - hip[1];
  const horizontal = Math.sqrt(legReach ** 2 - vertical ** 2);
  const spread = legHeading(t) * DEG;
  return r4([hip[0] + sg(side) * horizontal * Math.sin(spread), hip[2] + horizontal * Math.cos(spread)]);
}

function foot(side) {
  return {
    mode: 'floor',
    at: t => ankleXZ(side, t),
    heading: t => sg(side) * legHeading(t),
    pitch: -78,
    floor: heelPlane,
    pole: t => {
      const [x, z] = ankleXZ(side, t);
      return r4([0.5 * (x + sg(side) * 0.0815), 0.92, 0.5 * (z + pelvis(t)[2])]);
    },
  };
}

function hand(side) {
  return {
    mode: 'floor', at: [sg(side) * 0.16, 0.35], finger: [sg(side) * 0.25, 1],
    pole: [sg(side) * 0.22, 0.7, -0.35],
  };
}

const pose = build(duration, {
  pelvis,
  hips: { ...axes, rot: [[[1, 0, 0], hipPitch]] },
  chest: { waist: [[[1, 0, 0], t => lerp(33, 36, opening(t))]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { opening });

export default {
  id: 'n-passive-middle-split', name: '手撑被动横叉', nameEn: 'Hand-Supported Passive Middle Split',
  modelProfile: 'training-human-v3-armfix', fps: 30,
  timeline: { duration, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: [], side: 'both' },
  camera: {
    dir: [0.65, 0.48, 1],
    fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'pelvis'],
    pad: 0.14, k: 0.93, drift: 0, at: 2.4, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 920, height: 760, cx: 512, cy: 530 },
  stillAt: 2.4,
  props: [],
  keyFrames: [0, 1.1, 2.4, 4.3, 5.37],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
  },
};
