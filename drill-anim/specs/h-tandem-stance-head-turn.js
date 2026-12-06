import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';

const duration = 8;
const footOffset = 0.13900;
const right = keys([[0, 0], [1.5, 1], [2, 1], [3.5, 0]], duration);
const left = keys([[0, 0], [4, 0], [5.5, 1], [6, 1], [7.5, 0]], duration);
const headTurn = time => 38 * (left(time) - right(time));

function balanceArm(side) {
  return {
    mode: 'free', frame: 'chest', relax: 0.55,
    wrist: armWrist(side, 7, 20, 0.478),
    finger: armDir(side, 7, 20), normal: [-sg(side), 0, 0],
    poleUp: [sg(side) * 0.52, 1.05, -0.25],
  };
}
const pose = build(duration, {
  pelvis: [0, 0.940, 0.012],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: { left: balanceArm('left'), right: balanceArm('right') },
  // In the tandem stance, both heels and both forward axes occupy X = 0.
  feet: {
    right: { mode: 'floor', at: [0, footOffset], heading: 0, pitch: 0, pole: [-0.280, 0.56, 0.75] },
    left: { mode: 'floor', at: [0, -footOffset], heading: 0, pitch: 0, pole: [0.280, 0.56, 0.55] },
  },
}, { headTurn });

const fit = ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'];
export default {
  id: 'h-tandem-stance-head-turn',
  name: '脚跟贴脚尖站姿转头',
  nameEn: 'Tandem Stance Head Turns',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  // The V5 head extension adds yaw locally across the neck and head.
  v5r2: { fps: 30, head: perFrame(duration, time => [0, 0, +headTurn(time).toFixed(3)]) },
  timeline: { duration, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  props: [],
  highlight: { groups: ['calves', 'hip-abductors'], side: 'both', pulseBase: 0.28 },
  camera: { dir: [0.76, 0.24, 1], fit, pad: 0.15, fitTimeline: true, at: 1.75 },
  frame: { mode: 'fit', width: 860, height: 900, cx: 516, cy: 516 },
  stillAt: 1.75, keyFrames: [0, 52 / 30, 4, 172 / 30],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'pelvis' }, { j: 'shoulderCenter' }],
    allowContact: ['footL|floor', 'footR|floor'],
  },
};
