import { armDir, armWrist, build, keys, leg, lerp, restPtW, sg } from './_home-armfix-r1.mjs';

const duration = 10;
const lift = keys([[0, 0], [1.25, 0], [3.05, 1], [7.35, 1], [9.05, 0]], duration);
const airborne = keys([[0, 0], [1.12, 0], [2.0, 1], [8.25, 1], [9.35, 0]], duration);
const transfer = keys([[0, 0], [1.12, 1], [9.35, 1], [9.95, 0]], duration);
const freeStart = [0.115, 0.08402, 0.024];
const pelvis = t => [-0.022 - 0.083 * transfer(t) - 0.036 * airborne(t) + 0.006 * lift(t), 0.953 + 0.028 * lift(t), 0.024];
const hipAngle = t => 22 * lift(t);
const hipFrame = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], hipAngle(t)]] });
const abduction = t => 7 + 84 * lift(t);
const flex = t => 3 * lift(t);

function movingAnkle(t) {
  const ankle = leg('left', flex(t), 8 + 12 * (1 - lift(t)), [[[0, 0, 1], abduction(t)]]).ankle;
  const [x, y, z] = lerp(freeStart, restPtW(hipFrame(t), pelvis(t), ankle), airborne(t));
  return [x, Math.max(y, freeStart[1] + 0.030 * airborne(t)), z];
}

function balanceHand(side) {
  const sign = sg(side);
  const spread = t => 14 + 48 * transfer(t);
  const direction = t => armDir(side, 17, spread(t));
  return { mode: 'free', frame: 'chest', elbowTwist: 0,
    wrist: t => armWrist(side, 17, spread(t), 0.482),
    finger: t => direction(t).map((v,i) => v + [0,.063,.21][i]),
    normal: t => {
      const [x,y,z] = direction(t);
      return [-sign * Math.hypot(y,z), -Math.abs(x)*Math.cos(17*Math.PI/180), Math.abs(x)*Math.sin(17*Math.PI/180) + (side === 'left' ? .59 * lift(t) - .16 * transfer(t) - .06 : .12)];
    },
    pole: t => armWrist(side, 17, spread(t), 0.25).map((v,i) => v - [0,.08,.26][i]) };
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], hipAngle]] },
  chest: { waist: [[[0, 0, 1], t => 4 * lift(t)]] },
  hands: { left: balanceHand('left'), right: balanceHand('right') },
  feet: {
    right: { mode: 'floor', at: [-0.125, 0], heading: -4, pitch: 0, pole: [-0.155, 0.5, 1] },
    left: { mode: 'free', frame: 'world', ankle: movingAnkle,
      rot: [[[1, 0, 0], t => -2 * lift(t)], [[0, 0, 1], t => airborne(t) * (abduction(t) + hipAngle(t))]],
      pole: t => restPtW(hipFrame(t), pelvis(t), [0.081543, 0.91594, 1]) },
  },
  constraints: [{ type: 'reach', limb: 'rightLeg', angle: t => 171 + 4 * lift(t) - 14 * transfer(t) * (1 - airborne(t)) }],
  solve: { vars: ['py'], reg: { py: 0.10 } },
}, { lift });

const s={
 revisionOf: 't-standing-high-side-leg-hold', alignBendPlanes: true, name: '站立侧高抬腿保持', nameEn: 'Standing High Side Leg Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-abductors', 'abs'], side: 'left', pulseTrack: 'lift', pulseBase: 0.25 },
  camera: { dir: [0.28, 0.19, 1], fit: ['head','pelvis','leftKnee','rightKnee','leftToe','rightToe','leftPalm','rightPalm'],
    pad: 0.16, k: 1, at: 4.7, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 513 },
  props: [], stillAt: 4.7, keyFrames: [0, 0.95, 1.6, 2.1, 3.05, 4.7, 7.35, 8.2, 9.35],
  qa: { pins: [{ c: 'footR', when: 'always' }], allowContact: [] },
};
s.id='t-standing-high-side-leg-hold-r2';
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-10.6],[20,-13.6],[32,-11.6],[52,-10.9],[76,-4.4],[93,-3],[223,-3],[236,-4.6],[261,-11.3],[281,-11.6],[289,-13.7],[300,-10.6]],"right":[[0,11],[17,6.8],[34,9.7],[57,6],[253,6.1],[280,9.7],[289,6.8],[296,10.4],[300,11]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
