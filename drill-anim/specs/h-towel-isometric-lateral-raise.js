import { build, keys, sg } from './_home-armfix-r1.mjs';

const duration = 10.5;
// Seat, pelvis and foot placement from Hark's seated towel press (c78fefe7).
const seatedPelvis = [0, 0.602, 0.045];
const chair = { type: 'chair', at: [0, 0, 0.06], yaw: 0, height: 0.45, width: 0.46, depth: 0.50, back: 0.36 };
const tension = keys([[0, 0], [1, 1], [8, 1], [8.5, 0]], duration);
const effort = keys([[0, 0], [0.95, 0], [1.18, 1], [8, 1], [8.5, 0]], duration);

function grasp(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: time => [sign * (0.317 + 0.015 * tension(time)), 0.571 + 0.015 * tension(time), 0.166 + 0.004 * tension(time)],
    finger: [sign * 0.11, -1, 0.14], normal: [-sign, 0, 0],
    pole: [sign * 0.51, 0.711, 0.155],
  };
}

const motion = build(duration, {
  pelvis: seatedPelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: grasp('left'), right: grasp('right') },
  feet: {
    left: { mode: 'floor', at: [0.145, 0.42], heading: 6, pitch: 0, poleLow: [0.16, 0.55, 1] },
    right: { mode: 'floor', at: [-0.145, 0.42], heading: -6, pitch: 0, poleLow: [-0.16, 0.55, 1] },
  },
}, { tension, effort });

const grip = { cx: -0.09564, cy: -0.02992, r: 0.012, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const gripPoint = (side, along) => ({
  bone: side + 'Hand',
  offset: [-sg(side) * grip.cx, grip.cy, along - 0.006],
});
const towel = (from, to, r) => ({ type: 'band', from, to, r, sag: 0, colour: '#c4a282' });
// The narrow section above the cushion passes behind the thigh contact patch.
const seatEnd = sign => [sign * 0.248, 0.4568, 0.020];
const turning = sign => [sign * 0.279, 0.465, 0.093];
const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee'];

export default {
  id: 'h-towel-isometric-lateral-raise',
  name: '坐椅压毛巾静力侧平举',
  nameEn: 'Seated Towel Isometric Lateral Raise',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { grip: { side: 'right', ...grip }, grip2: { side: 'left', ...grip }, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [
    chair,
    towel(gripPoint('left', 0.059), gripPoint('left', -0.049), 0.0118),
    towel(gripPoint('left', -0.049), turning(1), 0.010),
    towel(turning(1), seatEnd(1), 0.008),
    towel(seatEnd(1), seatEnd(-1), 0.006),
    towel(seatEnd(-1), turning(-1), 0.008),
    towel(turning(-1), gripPoint('right', -0.049), 0.010),
    towel(gripPoint('right', -0.049), gripPoint('right', 0.059), 0.0118),
  ],
  highlight: { groups: ['deltoids'], side: 'both', pulseTrack: 'effort', pulseBase: 0.2 },
  camera: { dir: [0.54, 0.21, 1], fit, pad: 0.15, fitTimeline: true, at: 4.5 },
  frame: { mode: 'fit', width: 860, height: 880, cx: 515, cy: 515 },
  stillAt: 4.5, keyFrames: [0, 0.6, 4.5, 8.3],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'pelvis' }],
    allowContact: ['hip|chair', 'footL|floor', 'footR|floor'],
  },
};
