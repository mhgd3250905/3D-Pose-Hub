import { armDir, armWrist, build, DEG, keys, REST, restPtW, sg, SH, TH } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.45, 0], [1.90, 1], [2.15, 1], [3.80, 0],
  [4.45, 0], [5.90, 1], [6.15, 1], [7.80, 0]], duration);
const curl = keys([[0, 0], [0.35, 0], [1.90, 1], [2.15, 1], [3.85, 0],
  [4.35, 0], [5.90, 1], [6.15, 1], [7.85, 0]], duration);
const pelvis = t => [0.025 * curl(t), 0.111 + 0.026 * curl(t), 0];
const hipRotation = t => 36 * curl(t);
const hipsAt = t => ({ up: [1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], hipRotation(t)]] });
const thighAngle = t => -1.3 + 54.3 * lift(t);
const kneeBend = 4 * DEG;
function liftingFoot(side) {
  const hip = t => restPtW(hipsAt(t), pelvis(t), REST.hip(side));
  const knee = t => {
    const [x, y, z] = hip(t);
    const angle = thighAngle(t) * DEG;
    return [x - TH * Math.cos(angle), y + TH * Math.sin(angle), z];
  };
  const ankle = t => {
    const [x, y, z] = knee(t);
    const shin = thighAngle(t) * DEG - kneeBend;
    return [x - SH * Math.cos(shin), y + SH * Math.sin(shin), z];
  };
  return {
    mode: 'free', frame: 'world', ankle, pole: knee,
    rot: [[[0, 1, 0], -90], [[0, 0, 1], t => -86 - thighAngle(t)]],
  };
}
const roll = [[0,-79],[11,-79],[14,-78.2],[18,-75.3],[28,-65],[31,-63],[34,-62.2],[36,-62.4],[39,-63.7],[42,-66.2],[51,-75.1],[56,-77.5],[65,-77.5],[68,-76.8],[73,-73.6],[83,-64.5],[87,-62.5],[90,-62.2],[93,-63],[96,-64.7],[107,-75.1],[112,-78.3],[115,-79],[131,-79],[134,-78.2],[137,-76.2],[149,-64.2],[154,-62.2],[156,-62.4],[159,-63.7],[162,-66.2],[171,-75.1],[174,-76.9],[177,-77.5],[185,-77.5],[188,-76.8],[192,-74.4],[204,-63.9],[208,-62.3],[211,-62.3],[214,-63.5],[217,-65.5],[226,-74.2],[230,-77.3],[234,-78.9],[240,-79]];
function reachingHand(side) {
  const sign = sg(side);
  const angle = t => 184 - 113 * curl(t);
  const lateral = t => 12 - 17 * curl(t);
  return {
    mode: 'free', frame: 'chest',
    wrist: t => armWrist(side, angle(t), lateral(t), 0.481),
    finger: t => armDir(side, angle(t), lateral(t)),
    normal: [-sign, 0, 0],
    elbowTwist: t => {
      const f = 30 * t, j = roll.findIndex(([i]) => i >= f);
      if (j <= 0) return sign * roll[0][1];
      const [a,x] = roll[j-1], [b,y] = roll[j];
      return sign * (x + (y-x) * (f-a) / (b-a));
    },
    poleUp: [sign * 0.63, 1.10, 0.20],
  };
}

const motion = build(duration, {
  pelvis,
  hips: { up: [1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], hipRotation]] },
  chest: { waist: [[[0, 0, 1], t => 20 * curl(t)]] },
  hands: { left: reachingHand('left'), right: reachingHand('right') },
  feet: { left: liftingFoot('left'), right: liftingFoot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort: lift });

export default {
  id: 'h-straight-leg-v-up-r2', revisionOf: 'h-straight-leg-v-up', alignBendPlanes: true,
  name: '徒手直腿两头起',
  nameEn: 'Straight-Leg V-Up',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest', headFlexDeg: -10.6 },
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.30 },
  camera: { dir: [-0.25, 0.35, -1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.15, k: 1, at: 2, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 },
  props: [],
  stillAt: 2, keyFrames: [0, 0.45, 1.15, 1.9, 2.15, 3, 3.80, 4.45, 5.15, 5.90, 6.15, 7, 7.80, 8],
  qa: { pins: [], straight: [{ j: 'knee.left', min: 168 }, { j: 'knee.right', min: 168 }], allowContact: [] },
};
