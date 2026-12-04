// Maintain the squat while one palm braces the knee and the chest turns toward the overhead hand.
import { add, build, keys, lerp, mul, norm, REST, rot, sg, SH, sub, TH } from './_home-armfix-r1.mjs';

const duration = 10;
const pelvis = [0, 0.435, -0.082];
const pitch = 21;
const xAxis = [1, 0, 0];
const spineAxis = norm(rot(sub(REST.shoulderCenter, REST.pelvis), xAxis, pitch));
const left = keys([[0, 0], [0.5, 0], [2, 1], [3, 1], [4.5, 0]], duration);
const right = t => left(t - duration / 2);
const braceRight = keys([[0, 0], [0.4, 1], [4.6, 1], [5, 0]], duration);
const braceLeft = t => braceRight(t - duration / 2);
const turn = t => 46 * (left(t) - right(t));
const footX = 0.232, toe = 24;
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const low = p => add(pelvis, rot(sub(p, REST.pelvis), xAxis, pitch));
const up = (p, t) => add(low(REST.waist), rot(rot(sub(p, REST.waist), xAxis, pitch), spineAxis, turn(t)));

const kneePole = side => [sg(side) * 0.82, 0.43, 0.82];
function knee(side) {
  // The authoring foot target is aligned to the flat sole. Use the same two-bone
  // geometry as the scene to place the brace, then check it against the rendered mesh.
  const hip = low(REST.hip(side));
  const ankle = [sg(side) * footX, 0.089, 0];
  const gap = Math.hypot(...sub(ankle, hip));
  const aim = norm(sub(ankle, hip));
  const steer = sub(kneePole(side), hip);
  const n = norm(sub(steer, mul(aim, dot(steer, aim))));
  const along = (TH * TH - SH * SH + gap * gap) / (2 * gap);
  return add(add(hip, mul(aim, along)), mul(n, Math.sqrt(TH * TH - along * along)));
}

function hand(side) {
  const s = sg(side);
  const reach = side === 'left' ? left : right;
  const brace = side === 'left' ? braceLeft : braceRight;
  const k = knee(side);
  const bracePoint = add(k, [-s * 0.008, 0.043, -0.018]);
  const reachAim = norm([s * 0.22, 1, 0.30]);
  const reachPoint = t => add(up(REST.shoulder(side), t), mul(reachAim, 0.528));
  // The authoring palm frame is offset from the open V5 model's middle finger.
  const overheadFinger = [-s * 0.03259, 0.96391, -0.26423];
  const overheadNormal = [-s * 0.99946, -0.03259, 0.00438];
  const prayer = t => up([s * 0.017, 1.244, 0.194], t);
  // Sweep away from the shoulder before reaching up so the elbow does not fold sharply.
  const palm = t => {
    const q = reach(t);
    const endpoints = lerp(lerp(prayer(t), bracePoint, brace(t)), reachPoint(t), q);
    return add(endpoints, mul([s * 0.20, 0, 0.125], Math.sin(Math.PI * q)));
  };
  return {
    mode: 'free', frame: 'world', relax: 0.1,
    palmAt: palm,
    finger: t => lerp(lerp([0, 0.88, 0.47], [0, -0.16, 0.99], brace(t)), overheadFinger, reach(t)),
    normal: t => lerp(lerp([-s, 0, 0], [0, -1, 0], brace(t)), overheadNormal, reach(t)),
    pole: t => lerp(lerp([s * 0.39, 0.57, 0.19], [s * 0.48, 0.55, 0.12], brace(t)),
      [s * 0.49, 1.04, 0.03], reach(t)),
  };
}
const foot = side => ({ mode: 'floor', at: [sg(side) * footX, 0], heading: sg(side) * toe, pitch: 0, pole: kneePole(side) });
const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[xAxis, pitch]] },
  chest: { waist: [[spineAxis, turn]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { reach: t => left(t) + right(t), left, right, braceLeft, braceRight });

// Fit the face direction to the moving fingertip after it reaches shoulder height.
// Rows contain reach progress, then neck/head flexion, tilt, yaw and head-only flexion.
const gazeKeys = [
  [0, [0, 0, 0, 0]],
  [0.10, [1.2, 0, 0.8, 0]],
  [0.25, [-3.8, 0.2, 21.2, 11.7]],
  [0.35, [-12.6, -1.2, 36, 13.3]],
  [0.45, [-22.4, -1.8, 42.4, 13.3]],
  [0.55, [-37.3, -1.6, 42.5, 19.9]],
  [0.65, [-45.3, -2.2, 42.9, 20]],
  [0.75, [-53.3, -2.8, 43.9, 20]],
  [0.85, [-59.9, 2.1, 50.7, 19.7]],
  [0.93, [-57.3, 3.3, 57.7, 11.5]],
  [1, [-60, 0.2, 59.9, 8.3]],
];
const head = Array.from({ length: duration * 30 }, (_, frame) => {
  const t = frame / 30;
  const reach = left(t) + right(t);
  const side = Math.sign(left(t) - right(t));
  const next = Math.max(1, gazeKeys.findIndex(([amount]) => amount >= reach));
  const [start, from] = gazeKeys[next - 1];
  const [end, to] = gazeKeys[next];
  const [flex, tilt, yaw, headFlex] = lerp(from, to, (reach - start) / (end - start));
  return [flex, side * tilt, side * yaw, 0, headFlex];
});
const fit = ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm',
  'leftElbow', 'rightElbow'];

export default {
  id: 'h-deep-squat-tspine-reach', name: '深蹲单手上举转体', nameEn: 'Deep Squat Reach and Turn',
  sourceBatch: 'fitness-b2', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5r2: { head, fps: 30 },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  camera: { dir: [0, 0.13, 1], fit, pad: 0.16, k: 1, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, height: 830, cx: 512, cy: 530 },
  stillAt: 2.5, keyFrames: [0, 2.5, 5, 7.5],
  highlight: { groups: ['obliques', 'glute-max', 'scapular'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  qa: {
    pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })),
    allowContact: ['handL|handR', 'handL|thighL', 'handR|thighR', 'handL|kneeL', 'handR|kneeR',
      'thighL|shinL', 'thighR|shinR'],
  },
};
