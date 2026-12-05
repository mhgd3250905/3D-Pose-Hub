// t-quadruped-fingertip-palm-lift 跪姿指压抬掌心（四向） (Quadruped Fingertip Palm Lift, 4 directions) · fitness-b1 (2026-12-04, sandbox draft).
// Quadruped (hands under the shoulders, knees under the hips, toes tucked, flat back, neck neutral). Both hands together: press the
// finger pads and finger roots into the mat and lift the heels of the palms (pivot at the knuckles, elbows stay locked), hold,
// lower slowly; then lift the hands a few cm, turn them to the next finger direction and set them down: fingers forward ->
// fingers in (toward each other) -> fingers out -> fingers back toward the knees, and back to forward.
// Base pose, MCP-pivot palm lift and V5 finger shapes of h-quadruped-palm-lift (head +X, face down, body left -Z). The turn of the
// hand is taken by the upper-arm and forearm rolls (arm-orient r2 values of t-kneeling-wrist-flexor-stretch for fingers back),
// never across the elbow. The wrist stays under the shoulder for every direction.
// Loop 16 s = 4 blocks of 4 s: 0.9 s lift-turn-set (hover 5 cm), 0.3 s flat, 0.8 s lift, 0.8 s hold, 1.0 s lower, 0.2 s flat.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, fingersFlatUnderLift, V } from '../lib/flare2-r3.mjs';
const DUR = 16;
const KL = [-0.5101, 0.0364, -0.0857], KR = [-0.51, 0.0364, 0.0775];
const HX = -0.045, HZ = 0.19, OFF = -8.8, LIFT = 59.2, MCP = 0.080, HOV = 0.05;
const MY0 = 0.0405;
// block yaw (deg, + = fingers in), upper-arm / forearm roll per side sign (right +); fingers back = flexor-stretch values
const YAW = [0, 75, -75, -165], UA = [0, -25, 40, 80], EL = [0, -25, 40, 83];
const blk = t => Math.floor((((t % DUR) + DUR) % DUR) / 4), loc = t => (((t % DUR) + DUR) % DUR) % 4;
const sm = u => { const k = Math.max(0, Math.min(1, u)); return (1 - Math.cos(Math.PI * k)) / 2; };
const turn = t => sm(loc(t) / 0.9);                                      // 0 -> 1 over the hand turn
const pick = (A, t) => { const b = blk(t), a = A[(b + 3) % 4], c = A[b]; return a + (c - a) * turn(t); };
const yaw = t => pick(YAW, t), ua = t => pick(UA, t), el = t => pick(EL, t);
const hov = t => HOV * Math.sin(Math.PI * Math.min(1, loc(t) / 0.9));
const lift = t => { const u = loc(t); return u < 1.2 ? 0 : u < 2.0 ? sm((u - 1.2) / 0.8) : u < 2.8 ? 1 : u < 3.8 ? 1 - sm((u - 2.8) / 1.0) : 0; };
const MY = t => { const u = lift(t); return MY0 - 0.0249 * (1.5 * u - 0.5 * u * u) + hov(t); };
const ang = t => OFF + LIFT * lift(t);
const hand = s => {
  const sg = s === 'left' ? -1 : 1;
  const A = t => V.norm(V.rot([1, 0, 0], [0, 1, 0], sg * yaw(t)));            // finger / forearm-to-knuckle direction on the mat
  const AX = t => V.rot([0, 0, -1], [0, 1, 0], sg * yaw(t));                 // knuckle hinge axis (perpendicular to the fingers)
  // the wrist stays where it is in h-quadruped-palm-lift (under the shoulder); the hand turns about it (fingers in: the hands come
  // toward each other; fingers back: the palm lies toward the knees), so the straight arm always reaches the mat
  const M = t => { const a = A(t); return [HX + a[0] * MCP, MY(t), sg * HZ + a[2] * MCP]; };
  const R = (v, t) => V.rot(v, AX(t), sg === 0 ? 0 : ang(t));
  return {
    mode: 'free', frame: 'world', relax: 0,
    poleUp: [sg * 0.18, 0.95, -0.24],
    wrist: t => V.sub(M(t), V.mul(R(A(t), t), MCP)).map(x => +x.toFixed(5)),
    finger: t => R(V.rot(A(t), [0, 1, 0], sg * 12), t).map(x => +x.toFixed(5)),
    normal: t => R([0, -1, 0], t).map(x => +x.toFixed(5)),
    upperArmTwist: t => +(sg * ua(t)).toFixed(3), elbowTwist: t => +(sg * el(t)).toFixed(3),
  };
};
const P = build(DUR, {
  pelvis: [-0.4559, 0.4446, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 7.778]] },
  chest: { waist: [[[0, 0, 1], 0.02]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0356, -0.0857] },
    right: { mode: 'floor', at: [-0.868, 0.0775], heading: 90, pitch: 62, pole: [-0.515, 0.0356, 0.0775] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: KL, weight: 4 },
    { type: 'mid', limb: 'rightLeg', at: KR, weight: 4 },
    { type: 'reach', limb: 'leftArm', angle: 178, weight: 20 },
    { type: 'reach', limb: 'rightArm', angle: 178, weight: 20 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => -0.045 + 0.024 * lift(t), weight: 3 },
  ],
  solve: { vars: ['px', 'py', 'h0', 'c0'], reg: { px: 0.01, py: 0.01, h0: 0.02, c0: 0.2 }, iters: 60 },
}, { lift });
const ext = u => -29.0 + 93.0 * u - 11.2 * u * u;
const fingers = t => fingersFlatUnderLift(ext(lift(t)));
export default {
  id: 't-quadruped-fingertip-palm-lift', name: '跪姿指压抬掌心（四向）', nameEn: 'Quadruped Fingertip Palm Lift (4 Directions)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { headFlexDeg: -12 },   // neck neutral: eyes to the mat just ahead of the hands (the hub head hung toward the knees)
  v5r2: { fps: 30, hands: { left: perFrame(DUR, fingers), right: perFrame(DUR, fingers) } },
  highlight: { groups: ['forearms'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.75, 0.75, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftShoulder', 'rightShoulder', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 780, cx: 512, cy: 540 },
  stillAt: 2.4,
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [2.4, 6.4, 10.4, 14.4],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee' }, { j: 'rightKnee' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
  },
};
