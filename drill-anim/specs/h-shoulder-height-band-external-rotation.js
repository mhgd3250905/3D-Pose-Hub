import { add, build, DEG, FA, keys, mul, norm, REST, UA } from './_home-armfix-r1.mjs';
import cableReference from './rotator-cuff-C-r2.js';

const duration = 8;
const repetition = 4;
const turn = keys([[0, 0], [0.20, 0], [1.25, 1], [1.72, 1], [3.65, 0]], repetition);
const plane = 30 * DEG;
const upperArm = [-Math.cos(plane), 0, Math.sin(plane)];
const forward = [Math.sin(plane), 0, Math.cos(plane)];
const elbow = add(REST.shoulder('right'), mul(upperArm, UA));
const elevation = t => (15 + 65 * turn(t)) * DEG;
const forearm = t => add(mul(forward, Math.cos(elevation(t))), [0, Math.sin(elevation(t)), 0]);

// The upper arm stays level and slightly forward of the side. Rotate about this line with a straight wrist.
const palm = t => {
  const downBeforeTurn = add(mul(forward, Math.sin(elevation(t))), [0, -Math.cos(elevation(t)), 0]);
  const gripRoll = 16 * DEG;
  return add(mul(downBeforeTurn, Math.cos(gripRoll)), mul(upperArm, Math.sin(gripRoll)));
};
const idleElbow = add(REST.shoulder('left'), mul(norm([0.22, -1, 0.022]), UA));
const idleForearm = norm([0.12, -1, 0.09]);
const { pelvis, hips, feet, constraints, solve } = cableReference.pose.base;
const motion = build(duration, {
  pelvis, hips, feet, constraints, solve,
  hands: {
    right: {
      mode: 'free', frame: 'chest', relax: 0,
      wrist: t => add(elbow, mul(forearm(t), FA)), finger: forearm, normal: palm, poleUp: elbow,
    },
    left: {
      mode: 'free', frame: 'chest', relax: 1,
      wrist: add(idleElbow, mul(idleForearm, FA)), finger: idleForearm, normal: [-1, 0, 0.15], poleUp: idleElbow,
    },
  },
}, { turn });

const anchor = [0.015, 1.270, 1.055];
const door = (at, size, base) => ({ type: 'wall', at, size, yaw: 180, base });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });

export default {
  id: 'h-shoulder-height-band-external-rotation',
  sourceBatch: 'full-body-gaps-r2-batch2',
  name: '肩高 90/90 弹力带外旋',
  nameEn: 'Shoulder-Height 90/90 Band External Rotation',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['rotator-cuff'], side: 'right', pulseTrack: 'turn', pulseBase: 0.28 },
  v5: { hubGraspHands: ['right'] },
  breath: 0,
  camera: {
    dir: [-0.43, 0.24, 0.89],
    fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'rightElbow', 'rightShoulder'],
    pad: 0.25, k: 1, at: 1.5, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 790, cx: 520, cy: 540 },
  props: [
    // The anchor strap emerges from the hinge-side seam of the closed door.
    door([0.463, 0, 1.085], [0.86, 2.04, 0.055], '#b69a7d'),
    door([-0.019, 0, 1.069], [0.064, 2.09, 0.075], '#554f4a'),
    door([0.947, 0, 1.069], [0.064, 2.09, 0.075], '#554f4a'),
    door([0.463, 2.043, 1.069], [1.03, 0.047, 0.075], '#554f4a'),
    door([0.816, 0.955, 1.063], [0.04, 0.058, 0.021], '#504944'),
    band([0.015, 1.270, 1.104], anchor, 0.011, '#28252b'),
    { type: 'anchor', name: 'doorTie', at: anchor },
    { type: 'dHandle', side: 'right', name: 'handLoop', toward: 'doorTie', lean: 0.25 },
    band('doorTie', 'handLoop', 0.007, '#bb4b36'),
  ],
  stillAt: 1.5,
  keyFrames: [0, 0.4, 0.8, 1.2667, 1.5333, 1.9333, 2.6, 3.5, 3.9667, 5.2667, 7.9667],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [], allowContact: [],
  },
};
