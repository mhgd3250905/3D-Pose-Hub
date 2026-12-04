import { build, keys } from '../lib/home-anim.mjs';

const duration = 8;
const repSeconds = 4;
const footX = 1.23;
const footZ = 0.160;
const ankleY = 0.23911;
const hipZ = 0.081543;
const thighLength = 0.409740;
const shinLength = 0.416773;
const kneeAngle = 178 * Math.PI / 180;
const legLengthSquared = thighLength ** 2 + shinLength ** 2 - 2 * thighLength * shinLength * Math.cos(kneeAngle);
const reach = Math.sqrt(legLengthSquared - (footZ - hipZ) ** 2);
const sideOf = side => side === 'left' ? 1 : -1;
const lead = keys([[0, 0], [0.12, 0], [0.88, 1], [2.12, 1], [2.88, 0]], repSeconds);
const follow = keys([[0, 0], [1.12, 0], [1.88, 1], [3.12, 1], [3.88, 0]], repSeconds);
const support = (side, time) => {
  const local = (time + duration) % duration;
  const leader = local < repSeconds ? 'right' : 'left';
  return (side === leader ? lead : follow)(local % repSeconds);
};
const extension = time => Math.min(support('left', time), support('right', time));
const pitch = time => 2.64 + 9.48 * extension(time);
function pelvis(time) {
  // Measured armfix ankle height at the fixed toe support and hip bind offset.
  // Keep the leg and body on one line while the forearms and hands trade load.
  const theta = pitch(time) * Math.PI / 180;
  const c = Math.cos(theta), s = Math.sin(theta);
  return [footX - (reach + 0.047591) * c - 0.004532 * s,
    ankleY + (reach + 0.047591) * s - 0.004532 * c, 0];
}
const handZ = side => sideOf(side) * 0.193;

function hand(side) {
  const direction = [-1, sideOf(side) * 0.07];
  const pole = time => {
    const high = support(side, time);
    return [0.03 + 0.25 * high, 0.018 + 0.06 * high, handZ(side) + sideOf(side) * 0.035 * high];
  };
  return {
    plant: { mode: 'floor', at: time => [-0.231 + 0.217 * support(side, time), handZ(side)], finger: direction, pole },
    free: { mode: 'free', frame: 'world', relativeToPlant: true, wrist: [0, 0.039, 0],
      finger: [direction[0], 0, direction[1]], normal: [0, -1, 0], pole },
    w: time => Math.sin(Math.PI * support(side, time)),
    relax: 0,
  };
}

const foot = side => ({ mode: 'floor', at: [footX, sideOf(side) * footZ], heading: -90, pitch: 64 });
const motion = build(duration, {
  pelvis,
  hips: { up: [-1, 0, 0], front: [0, -1, 0],
    rot: [[[0, 0, 1], time => -pitch(time)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { extension });

const fit = ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'pelvis', 'leftToe', 'rightToe'];
export default {
  id: 'h-plank-up-down', name: '平板支撑上下', nameEn: 'Up-Down Plank',
  sourceBatch: 'fitness-b2', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'mat', at: [0.48, 0, 0], size: [1.99, 0.81, 0.006] }],
  highlight: { groups: ['abs', 'obliques', 'triceps'], side: 'both', pulseTrack: 'extension', pulseBase: 0.35 },
  camera: { dir: [-0.65, 0.42, -1], fit, pad: 0.14, fitTimeline: true, at: 2.0 },
  frame: { mode: 'fit', width: 850, height: 790, cx: 520, cy: 535 },
  stillAt: 2, keyFrames: [0, 1, 2, 3],
  qa: { pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};
