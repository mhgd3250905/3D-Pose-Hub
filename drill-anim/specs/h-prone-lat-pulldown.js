import { add, build, DEG, FA, keys, norm, REST, restToWorld, sg, sub, UA } from './_home-armfix-r1.mjs';
import { proneBody } from '../lib/neck-relief-floor-r1.mjs';

const duration = 8;
const repetition = 4;
const pull = keys([[0, 0], [0.68, 0], [1.85, 1], [2.12, 1], [3.39, 0]], repetition);
const hover = keys([[0, 0], [0.20, 0], [0.68, 1], [3.39, 1], [3.77, 0]], repetition);

// Head points along +X and the chest faces the floor. Keep the torso fixed while both elbows stop by the ribs.
const body = proneBody({});
body.pelvis[1] = 0.1332;
body.chest.waist[0][1] = 7;
const upperBody = { ...body.hips, rot: body.chest.waist };
const waist = add(body.pelvis, restToWorld(body.hips, sub(REST.waist, REST.pelvis)));

function limbOffset(length, rise, angle, sideSign) {
  const horizontal = Math.sqrt(length ** 2 - rise ** 2);
  return [horizontal * Math.cos(angle * DEG), rise, sideSign * horizontal * Math.sin(angle * DEG)];
}

function hand(side) {
  const sideSign = -sg(side);
  const shoulder = add(waist, restToWorld(upperBody, sub(REST.shoulder(side), REST.waist)));
  const elbow = t => {
    const progress = pull(t);
    const height = 0.062 + 0.021 * hover(t) + 0.007 * progress;
    return add(shoulder, limbOffset(UA, height - shoulder[1], 25 + 131 * progress, sideSign));
  };
  const forearm = t => {
    const progress = pull(t);
    const rise = -0.020 + 0.004 * hover(t) + 0.007 * progress;
    return limbOffset(FA, rise, 9 + 45 * progress ** 2, sideSign);
  };
  return {
    mode: 'free', frame: 'world',
    wrist: t => add(elbow(t), forearm(t)),
    pole: elbow,
    finger: t => norm(forearm(t)),
    normal: [0, -1, 0],
  };
}

function foot(side) {
  const sideSign = sg(side);
  return {
    mode: 'free', frame: 'hips', ankle: [sideSign * 0.083, 0.098, 0.053],
    rot: [[[0, 0, 1], -55]], pole: [-0.88, -0.60, -sideSign * 0.083],
  };
}

body.hands = { left: hand('left'), right: hand('right') };
body.feet = { left: foot('left'), right: foot('right') };
const motion = build(duration, body, { pull });

export default {
  id: 'h-prone-lat-pulldown',
  name: '俯卧屈肘下拉',
  nameEn: 'Prone Bent-Elbow Pulldown',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['lats', 'upper-back'], side: 'both', pulseTrack: 'pull', pulseBase: 0.25 },
  camera: {
    dir: [-0.24, 0.70, 0.72],
    fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 1, at: 2, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 870, cx: 520, cy: 530 },
  props: [],
  stillAt: 2,
  keyFrames: [0, 0.7, 1.2667, 2, 2.7, 3.4, 3.9, 5.2667, 6, 7.9667],
  qa: { pins: [], straight: [], allowContact: [] },
};
