// h-towel-slider-pike 毛巾滑行直腿折体 (Towel Slider Pike) · fitness-b5 (2026-12-04, sandbox draft).
// Straight-arm high plank, the balls of both feet on a folded towel (thin flat block prop that rides under the feet). Keeping the
// elbows and knees straight, lift the hips and slide the feet (with the towel) toward the hands into an inverted V; hold 1 s; slide
// the feet back into the plank. The hands never move; the shoulders stay over the wrists.
// Frame of h-plank-to-down-dog / _floor-pushup-r1 (head -X, face down, body left +Z), CPU solve px/py/h0 with straight-limb reaches.
// Order: the hips start rising first (pelvis leads), the feet slide a beat later and arrive with the hips; on the way back the feet
// lead out and the hips lower behind them. Foot pitch stays 78 deg (on the balls of the feet, ankles plantarflex as the shins rise),
// so the toe contact never rolls: the toe point and the towel move together.
// Loop 6 s = 1 rep, tempo 2-1-2: 0.5 s plank, 2 s in, 1 s hold, 2 s out, 0.5 s plank.
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
const DUR = 6, HW = 0.215, TW = 0.008;            // TW: towel block thickness; its top sits 2 mm above the mat (toe skin presses 2 mm in)
const hipU = keys([[0, 0], [0.5, 0], [2.4, 1], [3.5, 1], [5.6, 0]], DUR);
const slide = keys([[0, 0], [0.75, 0], [2.5, 1], [3.5, 1], [5.4, 0]], DUR);
const HX = -0.049, PITCH = 78, TOE0 = 1.198, TOE1 = 0.72;
const ankX = toe => +(toe + 0.194 * Math.cos(PITCH * Math.PI / 180)).toFixed(4);
const hand = s => ({ mode: 'floor', at: [HX, s * HW], finger: [-1, 0], pole: [0.42, 0.29, s * (HW + 0.30)] });
const foot = (s, toe, fl = 0.010) => ({ mode: 'floor', at: [ankX(toe), s * 0.10], heading: -90, pitch: PITCH, floor: fl });   // rigid foot points sit ~8 mm above the skinned toe; toe on the towel top (+2 mm)
const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
export default {
  id: 'h-towel-slider-pike', name: '毛巾滑行直腿折体', nameEn: 'Towel Slider Pike',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: { hipU: track(DUR, hipU), slide: track(DUR, slide) } },
  pose: {
    base: {
      pelvis: [0.42, 0.40, 0],
      hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -15]] },
      hands: { left: hand(1), right: hand(-1) },
      feet: { left: foot(1, TOE0), right: foot(-1, TOE0) },
      constraints: [
        reach('leftArm', 178.5, 5), reach('rightArm', 178.5, 5),
        reach('leftLeg', 178, 4), reach('rightLeg', 178, 4),
        { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
        { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
        { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: HX, weight: 0.0 },
        { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: 0.40, weight: 0.0 },
      ],
      solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
    },
    deltas: {
      hipU: { pelvis: [0.34, 0.94, 0], hips: { rot: [[[0, 0, 1], 72]] }, constraints: [{}, {}, {}, {}, {}, {}, { value: HX - 0.06, weight: 3.0 }, { value: 0.94, weight: 3.0 }] },
      slide: { feet: { left: foot(1, TOE1, 0.0053), right: foot(-1, TOE1, 0.0053) } },   // skinned toe sits higher as the ankle plantarflexes
    },
  },
  highlight: { groups: ['abs', 'deltoids'], side: 'both', pulseTrack: 'hipU', pulseBase: 0.3 },
  camera: { dir: [-0.15, 0.2, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.08, k: 1, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  keyFrames: [0.3, 1.5, 3.0, 4.5],
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.93, 0.69, 0.006] },
    { type: 'mat', colour: '#7f9bb3', edgeColour: '#6a8499', size: [0.2, 0.36, TW], follow: [{ bone: 'leftFoot' }, { bone: 'rightFoot' }], offset: [-0.06, 0, 0], fixY: 0.002 }],
  qa: {
    pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })),
    straight: ['left', 'right'].flatMap(side => [{ j: 'knee.' + side, min: 171 }, { j: 'elbow.' + side, min: 170 }]),
    allowContact: [],
  },
};
