import { build, keys, DEG, FA, UA, add, norm, REST, sub } from './_home-armfix-r1.mjs';

const duration = 6;
const slide = keys([[0, 0], [0.40, 0], [1.95, 1], [3.9, 1], [5.65, 0]], duration);
const release = keys([[0, 0], [2.03, 0], [2.63, 1], [3.3, 1], [3.9, 0]], duration);
const pelvis = [0, 0.950, 0];
const wallDepth = 0.284;

// The flat wall is in front of the athlete (+Z). During the slide the
// forearms stay on its face, then retract at unchanged height.
function hand(side) {
  const dir = side === 'left' ? 1 : -1;
  const shoulder = add(pelvis, sub(REST.shoulder(side), REST.pelvis));
  const elbowDepth = 0.232;
  const elbowRadius = Math.sqrt(UA ** 2 - (elbowDepth - shoulder[2]) ** 2);
  const el = t => {
    // Intersect the shoulder sphere with a plane parallel to the wall.
    const arc = (-81 + 162 * slide(t)) * DEG;
    return [shoulder[0] + dir * elbowRadius * Math.cos(arc), shoulder[1] + elbowRadius * Math.sin(arc),
      elbowDepth - 0.066 * release(t)];
  };
  const wrist = t => {
    const elbow = el(t);
    const x = dir * (0.228 + 0.027 * slide(t));
    const deltaX = x - elbow[0];
    const z = 0.255 - 0.067 * release(t);
    const deltaZ = z - elbow[2];
    return [x, elbow[1] + Math.sqrt(FA ** 2 - deltaZ ** 2 - deltaX ** 2), z];
  };
  return { mode: 'free', frame: 'world', relax: 0, wrist,
    finger: t => {
      const forward = sub(wrist(t), el(t));
      return norm([forward[0], forward[1], 0]);
    },
    normal: [0, 0, 1],
    pole: el,
  };
}

const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: {
    left: { mode: 'floor', at: [0.116, -0.075], heading: 5, pitch: 0 },
    right: { mode: 'floor', at: [-0.116, -0.075], heading: -5, pitch: 0 },
  },
  hands: { left: hand('left'), right: hand('right') },
}, { slide, release });

export default {
  id: 'h-wall-forearm-slide-lift-off',
  name: '面墙前臂滑举顶端离墙',
  nameEn: 'Wall Forearm Slide with Lift-Off',
  sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'wall', at: [0, 0, wallDepth], yaw: 180, size: [1.10, 2.0, 0.075], base: '#788693' }],
  highlight: { groups: ['serratus', 'scapular'], side: 'both', pulseTrack: 'slide', pulseBase: 0.27 },
  camera: { dir: [-1, 0.14, -0.24], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.14, fitTimeline: true, at: 2.95 },
  frame: { mode: 'fit', width: 765, height: 890, cx: 510, cy: 520 },
  stillAt: 2.95, keyFrames: [0, 0.4, 1.2, 1.95, 2.63, 2.95, 3.9, 4.8, 5.65, duration],
  qa: { pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};
