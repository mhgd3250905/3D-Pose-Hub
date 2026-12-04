// h-plank-to-down-dog 平板到下犬往返 (Plank to Downward Dog) · fitness-b1 (2026-12-04, sandbox draft).
// Start in a straight-arm high plank (hands under the shoulders, body one line, on the balls of the feet). Push the floor away and
// send the hips up and back: the shoulders travel back behind the hands (shoulder flexion opens), the spine stays long, legs stay
// straight and the heels sink toward the mat (the feet roll from the toes onto the soles; the toe contacts never slide). Hold the
// inverted V for 1 s, then roll forward back into the plank. Hands and toes stay where they are.
// Geometry and frame of _floor-pushup-r1 (head -X, face down, body left +Z); the V uses the pike solve of h-pike-pushup.
// Loop 6 s = 1 rep, tempo 2-1-2: 0.5 s plank, 2 s up, 1 s hold, 2 s down, 0.5 s plank.
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
const DUR = 6, HW = 0.215;
// two-stage lift: the hips start rising first (pelvis leads), then the shoulders press back (true push-back order)
const dog = keys([[0, 0], [0.5, 0], [2.5, 1], [3.5, 1], [5.5, 0]], DUR);
const press = keys([[0, 0], [0.8, 0], [2.6, 1], [3.5, 1], [5.2, 0]], DUR);
// r2 (Hark review: V too shallow): hands 6 cm further toward the feet (hand-foot distance between plank and dog, as people do it;
// the plank shoulders sit ~6 cm ahead of the wrists and the body stays one line), heels sink most of the way (heel 0.8)
const HX = 0.05;
const hand = s => ({ mode: 'floor', at: [HX, s * HW], finger: [-1, 0], pole: [0.42, 0.29, s * (HW + 0.30)] });
// the ankle rolls about the fixed toe contact (toe x 1.198, ankle-to-ball 0.194, as _floor-pushup-r1); heels sink to pitch 38
const pitchOf = heel => 76.2 - 38 * heel;
const foot = (s, heel) => ({ mode: 'floor', at: [+(1.198 + 0.194 * Math.cos(pitchOf(heel) * Math.PI / 180)).toFixed(4), s * 0.10], heading: -90, pitch: pitchOf(heel) });
const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
export default {
  id: 'h-plank-to-down-dog', name: '平板到下犬往返', nameEn: 'Plank to Downward Dog',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: { dog: track(DUR, dog), press: track(DUR, press) } },
  pose: {
    base: {
      pelvis: [0.44, 0.40, 0],
      hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -15]] },
      hands: { left: hand(1), right: hand(-1) },
      feet: { left: foot(1, 0), right: foot(-1, 0) },
      constraints: [
        reach('leftArm', 178.5, 5), reach('rightArm', 178.5, 5),
        reach('leftLeg', 178, 4), reach('rightLeg', 178, 4),
        { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
        { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
        { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0, weight: 0.3 },
        { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: 0.40, weight: 0.0 },
      ],
      solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
    },
    deltas: {
      // r2: inverted V with hands-arms-trunk one line (trunk ~49 deg up from the floor, shoulders fully flexed), hip angle ~90
      dog: { pelvis: [0.66, 0.72, 0], hips: { rot: [[[0, 0, 1], 70]] }, feet: { left: foot(1, 0.45), right: foot(-1, 0.45) },
        constraints: [{}, {}, {}, {}, {}, {}, {}, { value: 0.72, weight: 3.0 }] },
      press: { constraints: [{}, {}, {}, {}, {}, {}, { value: 0.41, weight: 1.0 }, {}] },
    },
  },
  highlight: { groups: ['deltoids', 'hamstrings', 'calves'], side: 'both', pulseTrack: 'dog', pulseBase: 0.3 },
  camera: { dir: [-0.2, 0.22, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftHeel', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.12, k: 1, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  keyFrames: [0.3, 1.5, 3.0, 4.5],
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.93, 0.69, 0.006] }],
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: ['left', 'right'].flatMap(side => [{ j: 'knee.' + side, min: 171 }, { j: 'elbow.' + side, min: 170 }]),
    allowContact: [],
  },
};
