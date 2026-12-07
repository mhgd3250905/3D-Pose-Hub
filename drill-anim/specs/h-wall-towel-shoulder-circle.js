import { armWrist, build, sub, add, REST } from './_home-armfix-r1.mjs';

const turnTime = 4;
const duration = 2 * turnTime;
const easeTime = 0.35;
const pelvis = [0, 0.952, 0.016];
const radius = 0.120;
const wristCentre = [-0.213, 1.336, 0.459];
const wallFace = 0.49878;

// Ramp up and down at the top while keeping the rest of each circle even.
function progress(time) {
  if (time < easeTime) {
    return (time / 2 - easeTime * Math.sin(Math.PI * time / easeTime) / (2 * Math.PI)) / (turnTime - easeTime);
  }
  if (time > turnTime - easeTime) return 1 - progress(turnTime - time);
  return (time - easeTime / 2) / (turnTime - easeTime);
}

function wrist(time) {
  const t = time > turnTime ? duration - time : time;
  const a = t === turnTime ? 0 : 2 * Math.PI * progress(t);
  // From behind the athlete looking at the wall, world -X is screen-right.
  return [wristCentre[0] - radius * Math.sin(a), wristCentre[1] + radius * Math.cos(a), wristCentre[2]];
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: {
    left: { mode: 'floor', at: [0.123, 0.020], heading: 4, pole: [0.135, 0.53, 0.61] },
    right: { mode: 'floor', at: [-0.123, 0.020], heading: -4, pole: [-0.135, 0.53, 0.61] },
  },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0.16, wrist: add(sub(armWrist('left', 4, 9, 0.477), REST.pelvis), pelvis),
      finger: [0.05, -1, 0.10], normal: [-1, 0, 0], pole: [0.44, 1.12, 0.12] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist,
      finger: [0, 1, 0], normal: [0, 0, 1], pole: [-0.52, 1.03, 0.17] },
  },
});

// Two thin layers show the folded edge. Both follow the wrist in the plane
// of the wall and keep a fixed depth and orientation as the arm circles.
const towelBack = wallFace - 0.00035;
const foldDepth = 0.0048;
function towelLayer(name, width, height, depth, back, colour) {
  return {
    type: 'wall', name, size: [width, height, depth], base: colour, rimK: 0.11,
    follow: [{ bone: 'rightHand' }], offset: [0.005, 0.076 - height / 2, 0], fixZ: back,
  };
}

export default {
  id: 'h-wall-towel-shoulder-circle',
  name: '单手贴墙毛巾画圈',
  nameEn: 'Wall Towel Shoulder Circles',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [
    { type: 'wall', name: 'support-wall', at: [0.065, 0, wallFace], yaw: 180,
      size: [1.10, 1.88, 0.088], base: '#b1a79c', rimK: 0.12 },
    towelLayer('folded-towel-back', 0.154, 0.211, foldDepth, towelBack, '#9abacb'),
    towelLayer('folded-towel-face', 0.143, 0.199, 0.0054, towelBack - foldDepth, '#729bb4'),
  ],
  highlight: { groups: ['deltoids', 'rotator-cuff'], side: 'right' },
  camera: { dir: [-1, 0.20, -0.48], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'rightPalm', 'rightElbow', 'leftPalm'],
    pad: 0.18, fitTimeline: true, at: 1 },
  frame: { mode: 'fit', width: 820, height: 884, cx: 507, cy: 523 },
  stillAt: 1, keyFrames: [0, 1, 2, 5],
  qa: {
    pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })),
    jointPins: [{ j: 'pelvis' }, { j: 'shoulderCenter' }],
    allowContact: ['handR|towel', 'towel|wall', 'footL|floor', 'footR|floor'],
  },
};
