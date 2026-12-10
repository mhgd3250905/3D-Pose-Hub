// Standing glute squeeze from office reference panel 3. One rep / 9 s at 30 fps.
// A small posterior pelvic tilt cues the contraction. The pelvis center, feet and
// upper trunk stay in place throughout the six-second hold; +Y up, +Z forward.
const duration = 9;
const pitchAxis = [1, 0, 0];
const tuck = 3.5;

function hipHand(sign) {
  // Use the palm placement tuned on V5 for n-pelvis-circle-lfx2.
  return {
    mode: 'free',
    frame: 'hips',
    palmAt: [sign * 0.16, 0.99, 0.02],
    finger: [-sign * 0.1, -0.3, 0.95],
    normal: [-sign, 0, 0],
    poleUp: [sign * 0.6, 1.15, -0.3],
    touch: { clear: 0.009, from: 0, solve: 'bisect', iters: 16 },
  };
}

function plantedFoot(sign) {
  return {
    mode: 'floor',
    at: [sign * 0.126, 0],
    heading: sign * 6,
    pitch: 0,
    poleLow: [sign * 0.17, 0.55, 1],
  };
}

export default {
  id: 'o-standing-glute-squeeze',
  name: '站姿等长夹臀',
  nameEn: 'Standing Isometric Glute Squeeze',
  sourceBatch: 'office-glute-squeezes',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  breath: 0,
  timeline: { duration, tracks: { squeeze: [[0, 0], [0.8, 0], [1.6, 1], [7.6, 1], [8.4, 0]] } },
  pose: {
    base: {
      pelvis: [0, 0.951, -0.012],
      hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, 0]] },
      chest: { waist: [[pitchAxis, 0]] },
      hands: { left: hipHand(1), right: hipHand(-1) },
      feet: { left: plantedFoot(1), right: plantedFoot(-1) },
      constraints: [],
      solve: { vars: [], reg: {} },
    },
    deltas: {
      squeeze: { hips: { rot: [[pitchAxis, -tuck]] }, chest: { waist: [[pitchAxis, tuck]] } },
    },
  },
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  highlight: { groups: ['glute-max'], side: 'both', pulseTrack: 'squeeze', pulseBase: 0.18 },
  camera: {
    dir: [0.92, 0.15, -0.64],
    fit: ['head', 'pelvis', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.16, k: 1, drift: 0, at: 4.6, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 660, height: 860, cx: 512, cy: 520 },
  stillAt: 4.6,
  props: [],
  keyFrames: [0, 1.2, 1.6, 4.6, 7.6, 8.9],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 160 }, { j: 'knee.right', min: 160 }],
    allowContact: ['handL|torso', 'handR|torso'],
  },
};
