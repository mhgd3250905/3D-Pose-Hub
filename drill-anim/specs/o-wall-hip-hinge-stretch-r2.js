import original from './o-wall-hip-hinge-stretch-kn1.js';

const spec = structuredClone(original);
spec.id = 'o-wall-hip-hinge-stretch-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;

// The wall's working face is at its origin for yaw 180. The wrist is set
// back to accommodate the thickness of the open V6 hand.
const wristY = 1.038;
const wristZ = .4699;
const wristX = .215;
const ankleZ = -.30;
const ankleX = .13;


for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const hand = spec.pose.base.hands[side];
  delete hand.poleUp;
  hand.wrist = [sign * wristX, wristY, wristZ];
  // Match the right palm's surface to the wall without widening the stance.
  if (side === 'right') hand.normal = [-.016, 0, 1];
  hand.pole = [sign * .28, .61, .12];
  hand.elbowTwist = sign * 62;
  Object.assign(spec.pose.base.feet[side], {
    at: [sign * ankleX, ankleZ],
    pole: [sign * .115, .5, .65],
  });
}

const rad = Math.PI / 180;
const reach = (a, b, angle) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(angle * rad));
const ease = x => .5 - .5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
const sample = (t, first, main, deeper) => {
  const enter = ease((t - .5) / 1.7);
  const deepen = ease((t - 3.4) / .8);
  const leave = ease((t - 5.2) / 2.2);
  return first + ((main - first) * enter + (deeper - main) * deepen) * (1 - leave);
};

function solve(t) {
  const pitch = sample(t, 57, 82.5, 85);
  const c = Math.cos(pitch * rad);
  const s = Math.sin(pitch * rad);
  // V6 offsets from the pelvis, in the unrotated rig.
  const shoulderY = .4067218 * c + .0124247 * s;
  const shoulderZ = .4067218 * s - .0124247 * c;
  const hipY = -.0475906 * c + .0045322 * s;
  const hipZ = -.0475906 * s - .0045322 * c;
  const knee = sample(t, 164, 162, 163);
  const elbow = sample(t, 166.2, 166.5, 177.4);
  const leg = reach(.409740, .416773, knee);
  const arm = reach(.25678055, .22804636, elbow);
  const yAt = z => .08402078 - hipY + Math.sqrt(
    leg ** 2 - (ankleX - .081543) ** 2 - (ankleZ - (z + hipZ)) ** 2);

  // With the ankle fixed and the knee slightly bent, solve for the
  // posterior pelvis position whose shoulder is one arm reach from the wall.
  let lo = -.7;
  let hi = -.05;
  for (let i = 0; i < 40; i++) {
    const z = (lo + hi) / 2;
    const r = Math.hypot(wristX - .1879072, wristY - (yAt(z) + shoulderY), wristZ - (z + shoulderZ));
    if (r > arm) lo = z;
    else hi = z;
  }
  const z = (lo + hi) / 2;
  return { y: yAt(z), z, pitch };
}

const values = Array.from({ length: 241 }, (_, i) => solve(i / 30));
const track = key => values.map((value, i) => [i / 30, value[key], 'linear']);
spec.timeline.tracks = {
  stretch: original.timeline.tracks.stretch,
  height: track('y'),
  setback: track('z'),
  hinge: track('pitch'),
};
spec.pose.deltas = {
  height: { pelvis: [{}, 1] },
  setback: { pelvis: [{}, {}, 1] },
  hinge: { hips: { rot: [[{}, 1]] } },
};
spec.camera.dir = [-1, .16, -.35];
spec.camera.at = 4.6;
spec.stillAt = 4.6;
spec.keyFrames = [0, 2.8, 4.6, 5.2, 7.4];

export default spec;
