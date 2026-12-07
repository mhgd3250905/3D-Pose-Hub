// h-sphinx-pushup 前臂撑起臂屈伸 (sphinx push-up) · fitness-r14 batch 8 (qua, 2026-12-06, branch qua/fitness-r14).
// Forearm plank: elbows under the shoulders, palms flat on the mat in front of the elbows, on the balls of the feet, body one line.
// Pressing through the heels of the hands, both elbows straighten (>= 172 deg at the top) and lift the forearms off the mat; then the
// elbows bend and the forearms come back down. The palms never move; the toes never slide; knees stay straight (>= 172 deg).
// Frame and forearm-plank geometry of h-forearm-plank (head -X, face down, body left +Z; toe contact x 1.197). The palms are floor-pinned
// flat at x HX (fingers forward). Solver px / py / h0 with only these pulls: arm reach angle on 'ext' (A0 at the bottom -> 176), shoulder
// height SY -> 0.467 and shoulder x 0.03 -> -0.01 on 'ext', straight legs (weight 6), so the body pivots about the toes (ankle pitch follows
// the incline: 64 -> PT deg about the fixed toe contact) and the forearms come down onto the mat at the bottom.
// round 2: round 1 held the elbows on the mat with 'mid' constraints handed off by a 'free' track; the right elbow pinched to 0.78
// (V5) during that hand-off, so the mid constraints are gone and the bottom is set by the arm angle + shoulder height alone.
// Forearm roll: hub elbowTwist = minus the V5 elbow twist read in probes, carried by 'ext'; right arm upperArmTwist UAT -30 (the right
// elbow crease pinched to 0.81 at elbow 106-122 deg without it; each -10 deg there adds ~+10 deg elbow twist, taken out of ET.right).
// 2 reps x 3.5 s = 7 s: bottom 0.4, press 1.2, top 0.4, lower 1.2, bottom 0.3.
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
let UAT = -30;
const DUR = 7, EZ = 0.165, HX = -0.215, HZ = 0.135, TOE = 1.197, FZ = 0.085, PT = 74, A0 = 98, SY = 0.314, ET = { right: 33, left: -87 }, ET1 = { right: -28, left: -3 };
const ext = keys([[0, 0], [0.4, 0], [1.6, 1], [2.0, 1], [3.2, 0], [3.9, 0], [5.1, 1], [5.5, 1], [6.7, 0]], DUR);
const hand = s => ({ mode: 'floor', at: [HX, s * HZ], finger: [-1, s * 0.1], poleUp: [0.3, 0.6, s * 0.75], elbowTwist: ET[s > 0 ? 'left' : 'right'], ...(s < 0 ? { upperArmTwist: UAT } : {}) });
const foot = (s, pitch) => ({ mode: 'floor', at: [+(TOE + 0.194 * Math.cos(pitch * Math.PI / 180)).toFixed(4), s * FZ], heading: -90, pitch });
export default {
  id: 'h-sphinx-pushup', name: '前臂撑起臂屈伸', nameEn: 'Sphinx Push-Up',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: { ext: track(DUR, ext) } },
  pose: {
    base: {
      pelvis: [0.55, 0.36, 0],
      hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -12]] },
      chest: { waist: [[[0, 0, 1], 0]] },
      hands: { right: hand(-1), left: hand(1) },
      feet: { right: foot(-1, 64), left: foot(1, 64) },
      constraints: [
        { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: SY, weight: 3 }, { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.03, weight: 0.5 },
        { type: 'reach', limb: 'rightArm', angle: A0, weight: 4 }, { type: 'reach', limb: 'leftArm', angle: A0, weight: 4 },
        { type: 'reach', limb: 'rightLeg', angle: 178, weight: 6 }, { type: 'reach', limb: 'leftLeg', angle: 178, weight: 6 },
        { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.4 }, { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.4 },
      ],
      solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
    },
    deltas: {
      ext: { hands: { right: { elbowTwist: ET1.right }, left: { elbowTwist: ET1.left } }, feet: { right: foot(-1, PT), left: foot(1, PT) }, constraints: [{ value: 0.467 }, { value: -0.01 }, { angle: 176 }, { angle: 176 }] },
    },
  },
  highlight: { groups: ['triceps', 'abs'], side: 'both', pulseTrack: 'ext', pulseBase: 0.3 },
  camera: { dir: [-0.45, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.14, k: 1.0, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 530 },
  stillAt: 1.8,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 1.0, 1.8, 2.6],
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: ['upperArmR|torso', 'upperArmL|torso'],
  },
};
