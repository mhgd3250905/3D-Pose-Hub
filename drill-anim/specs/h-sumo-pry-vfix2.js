// Keep the published lfx4 pelvis, foot targets, knee poles, leg rolls and timing.
// Only the torso and arms move toward the existing medial knee positions.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 8;
const p = keys([[0, 0], [0.2, 0], [1.8, 1], [3.2, 1], [4.0, 0], [4.2, 0], [5.8, 1], [7.2, 1]], DUR);
const pry = keys([[0, 0], [1.8, 0], [2.4, 1], [3.0, 1], [3.6, 0], [5.8, 0], [6.4, 1], [7.0, 1], [7.6, 0]], DUR);
const FX = 0.36, TOE = 38;
const TOP = [0, 0.70, 0.02], BOT = [0, 0.47, -0.02];
const lean = t => 12 + 20 * p(t);
// The wide published stance needs independent palm heels facing one another.
// The outward elbow path follows the existing, outward-only knee press.
const mix = (a, b, v) => a + (b - a) * v;
const insideKnee = [[0.39275, 0.56338, 0.120], [0.39666, 0.56348, 0.1245], [0.39736, 0.55753, 0.132]];
const elbow = t => {
  const amount = pry(t), section = amount <= 0.75 ? 0 : 1;
  const weight = section === 0 ? amount / 0.75 : (amount - 0.75) / 0.25;
  return insideKnee[section].map((v, i) => mix(v, insideKnee[section + 1][i], weight));
};
// MCP, PIP, DIP and spread for index to little finger, then thumb flex, adduction and IP.
const relaxedFingers = [[8, 12, 5, -6, 11, 15, 6, 0, 15, 19, 7, -6, 19, 22, 8, -11, 7, 12, 7]];
const hand = s => ({
  mode: 'free', frame: 'world',
  wrist: t => {
    const end = elbow(t), down = p(t);
    return r4([sg(s) * mix(0.121, end[0] - 0.0915, down),
      mix(0.939, end[1] + 0.016, down), mix(0.305, end[2] + 0.2079, down)]);
  },
  pole: t => {
    const end = elbow(t), down = p(t);
    return r4([sg(s) * mix(0.51, end[0], down),
      mix(0.65, end[1], down), mix(0.20, end[2], down)]);
  },
  finger: [-sg(s) * 0.27, 0.32, 0.91], normal: [-sg(s), 0, 0], relax: 0.8,
});
const shoulder = s => t => {
  const down = p(t), tilt = (lean(t) + 15 * down) * Math.PI / 180;
  const y = -0.035 * down, z = -0.020 * down;
  return r4([sg(s) * 0.046 * down, y * Math.cos(tilt) + z * Math.sin(tilt),
    -y * Math.sin(tilt) + z * Math.cos(tilt)]);
};
// --- lfx1 knee pole (world, along the foot heading) ---
const D = 2, PO = 22, PRY = 6, TT0 = 40, TT1 = 20, KT0 = 20, KT1 = 5;
const kneeW = s => t => { const h = (TOE + PO + PRY * pry(t)) * Math.PI / 180; return r4([sg(s) * (FX + D * Math.sin(h)), 0.5, D * Math.cos(h)]); };
// thigh / shin roll toward the knee's bend direction (engine thighTwist / kneeTwist; + on the right leg, mirrored on the left)
const thighTw = s => t => +(-sg(s) * (TT0 + TT1 * p(t))).toFixed(4) + 0;
const kneeTw = s => t => +(-sg(s) * (KT0 + KT1 * p(t))).toFixed(4) + 0;
const P = build(DUR, {
  pelvis: t => r4(TOP.map((x, i) => x + (BOT[i] - x) * p(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { body: [[[1, 0, 0], t => 23 * p(t)]], waist: [[[1, 0, 0], t => -8 * p(t)]] },
  shoulders: { left: shoulder('left'), right: shoulder('right') },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: TOE, pitch: 0, pole: kneeW('left'), thighTwist: thighTw('left'), kneeTwist: kneeTw('left') },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -TOE, pitch: 0, pole: kneeW('right'), thighTwist: thighTw('right'), kneeTwist: kneeTw('right') },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: p, pry });
export default {
  id: 'h-sumo-pry-vfix2', revisionOf: 'h-sumo-pry-vision-r1', name: '相扑深蹲肘推膝停留', nameEn: 'Sumo Squat Hold with Elbow Pry',
  v5: { scapulaShift: true, headFlexDeg: -16 },
  v5r2: { fps: 30, hands: { left: relaxedFingers, right: relaxedFingers } },
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors', 'glute-max'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.55, 0.25, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.2, k: 0.85, drift: 3, at: 2.6, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 680, cx: 512, cy: 580 },
  stillAt: 2.6,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'pelvis'],
    blobs: [{ j: 'leftAnkle', rx: 46, ry: 11, a: 0.6 }, { j: 'rightAnkle', rx: 46, ry: 11, a: 0.6 }],
    bands: [{ from: 'leftAnkle', to: 'rightAnkle', mid: 'pelvis', rx: 90, ry: 14, a: 0.25, dy: 4, sag: 0.0 }] },
  props: [{ type: 'mat', at: [0, 0, 0.05], size: [0.61, 1.4, 0.006], yaw: 90 }],
  keyFrames: [0.2, 1.2, 2.6],
  qa: {
    pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [],
    allowContact: ['handL|handR', 'forearmL|forearmR', 'upperArmL|thighL', 'upperArmR|thighR', 'forearmL|thighL', 'forearmR|thighR', 'upperArmL|kneeL', 'upperArmR|kneeR'],
  },
};
