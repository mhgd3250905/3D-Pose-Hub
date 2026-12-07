// h-quadruped-alternating-arm-reach 四点支撑交替前伸臂 (Quadruped Alternating Arm Reach) · fitness-b17 (2026-12-04, sandbox draft, Hark).
// Quadruped = w-bird-dog-gc1 / w-bird-dog-r1 start pose (files unchanged; pelvis 0.4495, trunk pitch 7.778 deg, hands under the
// shoulders, knees under the hips, both feet kneeling with toes tucked). Legs stay down the whole time (no leg reach, unlike bird dog).
// One arm reaches straight forward to trunk height, thumb up (palm facing in), hold, back to the mat; then the other arm. The trunk
// stays level and does not turn. The reaching arm is the bird dog's free hand (plant -> free blend with an arc), tilted down by the
// trunk pitch (7.35 deg, pelvis 2 mm lower here: the support elbows straight without over-reach on a 1 mm mat) so it ends in line with the trunk; left upper-arm twist -10 as w-bird-dog-r1 (mirrored +10 right).
// Head +X, face down (-Y), body right = +Z, body left = -Z. Loop 8 s: left arm 0-4 s, right arm 4-8 s; each 0.3 rest, 1.2 out,
// 1.4 hold, 1.0 back, 0.1 rest.
import { REST, r4, sampler, track, DEG } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';
const HEADX = -10;   // neck neutral: V5 v5r2 head lifted 10 deg (- = chin away from the chest) so the head lines up with the trunk
const DUR = 8;
const PITCH = 7.35, TILT = PITCH * DEG, AR = 0.4838;
const dir = [0, Math.cos(TILT), Math.sin(TILT)];
const WR = s => { const S = REST.shoulder(s), g = s === 'left' ? 1 : -1; return r4([S[0] - g * 0.02, S[1] + AR * dir[1], S[2] + AR * dir[2]]); };
const rep = t0 => [[t0, 0], [t0 + 0.3, 0], [t0 + 1.5, 1], [t0 + 2.9, 1], [t0 + 3.9, 0]];
const pL = sampler([...rep(0), [4, 0], [8, 0]], DUR), pR = sampler([[0, 0], ...rep(4), [8, 0]], DUR);
const tracks = { reachL: track(DUR, pL), reachR: track(DUR, pR), reach: track(DUR, t => pL(t) + pR(t)) };
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const armHand = s => { const g = s === 'left' ? 1 : -1, z = s === 'left' ? -0.19 : 0.19;
  return { plant: floorHand(z), free: { mode: 'free', frame: 'chest', wrist: WR(s), finger: r4(dir), normal: [-g, 0, 0], poleUp: [g * 0.45, 1.6, 0.3] },
    w: 0, arc: 0.08, arcDir: [0.6, 0.8, 0], upperArmTwist: -10 * g, elbowTwist: 0 }; };
export default {
  id: 'h-quadruped-alternating-arm-reach', name: '四点支撑交替前伸臂', nameEn: 'Quadruped Alternating Arm Reach',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks },
  v5r2: { fps: 30, head: perFrame(DUR, () => [HEADX, 0, 0]) },
  pose: {
    base: {
      pelvis: [-0.4559, 0.4475, -0.0041],
      hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PITCH]] },
      chest: { waist: [[[0, 0, 1], 0.02]] },
      hands: { left: armHand('left'), right: armHand('right') },
      feet: {
        left: { mode: 'floor', at: [-0.868, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0407, -0.0857] },
        right: { mode: 'floor', at: [-0.868, 0.0775], heading: 90, pitch: 62, pole: [-0.515, 0.0407, 0.0775] },
      },
      constraints: [],
      solve: { vars: [], reg: {} },
    },
    deltas: { reachL: { hands: { left: { w: 1 } } }, reachR: { hands: { right: { w: 1 } } } },
  },
  highlight: { groups: ['deltoids', 'abs'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  camera: { dir: [-0.2, 0.4, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftWrist', 'rightWrist'], pad: 0.12, k: 0.85, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 545 },
  stillAt: 2.2,
  shadow: { joints: ['rightPalm', 'leftPalm', 'rightKnee', 'leftKnee', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.3, 0, 0], size: [1.83, 0.61, 0.001] }],
  keyFrames: [0.2, 2.2, 3.95, 6.2],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'params.reachL<0.001' }, { c: 'handR', when: 'params.reachR<0.001' }],
    straight: [{ j: 'elbow.right', min: 170 }, { j: 'elbow.left', min: 170 }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
};
