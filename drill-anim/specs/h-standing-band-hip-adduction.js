import baseline from './h-band-standing-adduction-et1-kn1.js';

const spec = structuredClone(baseline);
const { base, deltas } = spec.pose;
// Shift over the supporting foot and leave room between the crossing legs.
const shift = 0.055;
base.pelvis[0] += shift + 0.02;
base.pelvis[1] -= 0.006;
deltas.kn1y.pelvis[1] -= 0.006;
base.feet.right.ankle[1] += 0.008;
deltas.k1.feet.right.ankle[1] += 0.008;
base.feet.right.ankle[2] += 0.03;
deltas.k2.feet.right.ankle[2] += 0.03;
base.feet.right.pole[2] += 0.075;
deltas.k5.feet.right.pole[2] += 0.075;
for (const key of ['ankle', 'pole']) {
  base.feet.right[key][0] += shift;
  for (const delta of Object.values(deltas)) {
    const offset = delta.feet?.right?.[key];
    if (typeof offset?.[0] === 'number') offset[0] += shift;
  }
}
deltas.work = {
  feet: { right: { ankle: [shift - 0.04], pole: [shift - 0.03] } },
};
const relaxedHand = {
  mode: 'free', frame: 'chest', finger: [0, -1, 0.19],
  wrist: [0.272, 0.91, 0.04], normal: [-1, 0, 0.01],
  poleUp: [0.39, 1.12, -0.23], relax: 1,
};
base.hands.left = relaxedHand;
base.hands.right = {
  ...relaxedHand, wrist: [-0.276, 0.91, 0.04], normal: [1, 0, 0.01],
  poleUp: [-0.39, 1.12, -0.23],
};
const anchor = [-0.94, 0.145, 0.218];
const panelX = -0.985;
const sideDoor = (z, size, base, y = 0) =>
  ({ type: 'wall', at: [panelX, y, z], size, yaw: 90, base });
const props = [
  sideDoor(-0.239, [0.81, 2.04, 0.036], '#b69a7d'),
  sideDoor(0.211, [0.06, 2.08, 0.065], '#554f4a'),
  sideDoor(-0.684, [0.06, 2.08, 0.065], '#554f4a'),
  sideDoor(-0.237, [0.956, 0.043, 0.065], '#554f4a', 2.077),
  { type: 'wall', at: [-0.96, 0.936, -0.558], size: [0.04, 0.067, 0.021],
    yaw: 90, base: '#504944' },
  { type: 'anchor', name: 'door-strap', at: anchor },
  { type: 'band', from: [-0.990, 0.145, 0.1735], to: anchor, r: 0.006,
    sag: 0, colour: '#28252b' },
  { type: 'ankleStrap', side: 'right', name: 'ankle-cuff', toward: 'door-strap',
    up: 0.085, width: 0.045, gap: 0.005 },
  { type: 'band', from: 'door-strap', to: 'ankle-cuff', r: 0.007,
    sag: 0, colour: '#b94d38' },
];

export default {
  ...spec,
  id: 'h-standing-band-hip-adduction',
  name: '低位门锚站姿弹力带髋内收',
  nameEn: 'Low-Anchor Standing Band Hip Adduction',
  fps: 30,
  sourceBatch: 'full-body-gaps-r2-batch2',
  modelProfile: 'training-human-v2plus',
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  alignBendPlanes: true,
  camera: { dir: [0.39, 0.14, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis',
    'leftPalm', 'rightPalm', 'leftAnkle', 'rightAnkle', 'leftKnee', 'rightKnee'],
    pad: 0.20, k: 0.86, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 740, cx: 580, cy: 543 },
  props,
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: [] },
};
