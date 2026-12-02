import { build, DEG, keys, sg } from './_home-armfix-r1.mjs';
import { V } from '../lib/flare2-r2.mjs';
import { proneBody, MAT } from '../lib/neck-relief-floor-r1.mjs';

const duration = 6;
const rise = keys([[0, 0], [0.65, 0], [1.8, 1], [3.8, 1], [5.35, 0]], duration);
const reach = 0.475;
const spread = 42 * DEG;

function armAt(side, time) {
  const angle = (-14.7 + 4.7 * rise(time)) * DEG;
  const direction = V.norm([sg(side) * Math.sin(spread) * Math.cos(angle),
    Math.cos(spread) * Math.cos(angle), -Math.sin(angle)]);
  const thumbUp = V.norm(V.sub([0, 0, -1], V.mul(direction, V.dot(direction, [0, 0, -1]))));
  const palm = V.mul(V.cross(direction, thumbUp), sg(side));
  const shoulder = [sg(side) * 0.1879, 1.3702, -0.0042];
  return {
    wrist: V.add(shoulder, V.mul(direction, reach)),
    direction,
    palm,
    pole: V.sub(V.add(shoulder, V.mul(direction, 0.24)), V.mul(thumbUp, 0.28)),
  };
}

function hand(side) {
  return {
    mode: 'free', frame: 'chest',
    wrist: t => armAt(side, t).wrist,
    finger: t => armAt(side, t).direction,
    normal: t => armAt(side, t).palm,
    poleUp: t => armAt(side, t).pole,
  };
}

const body = proneBody({ left: hand('left'), right: hand('right') });
body.pelvis[1] = 0.1333;
body.chest.waist[0][1] = t => 6 + 9 * rise(t);
for (const foot of Object.values(body.feet)) {
  foot.ankle[1] += 0.012;
  foot.ankle[2] += 0.0009;
}
const motion = build(duration, body, { rise });

export default {
  id: 'h-prone-y-back-extension-hold',
  name: '俯卧 Y 字背伸停顿',
  nameEn: 'Prone Y Back Extension Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['erectors', 'scapular'], side: 'both', pulseTrack: 'rise', pulseBase: 0.25 },
  camera: {
    dir: [0.36, 0.49, 1],
    fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 1, at: 2.6, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 910, height: 880, cx: 516, cy: 532 },
  props: [{ ...MAT, at: [-0.42, 0, 0], size: [2.22, 1.06, 0.006] }],
  stillAt: 2.6,
  keyFrames: [0, 0.65, 1.25, 1.8, 2.8, 3.8, 4.55, 5.35, 6],
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 160 }, { j: 'elbow.right', min: 160 }], allowContact: [] },
};
