import { add, build, DEG, FA, keys, REST, sub, UA } from './_home-armfix-r1.mjs';

const duration = 8;
const pull = keys([
  [0, 0], [.4, 0], [1.68, 1], [2.12, 1], [3.62, 0],
  [4.4, 0], [5.68, 1], [6.12, 1], [7.62, 0],
], duration);
const pelvis = [.018, .914, -.043];
const shoulder = add(pelvis, sub(REST.shoulder('right'), REST.pelvis));

function arm(length, sagittal, lateral) {
  const angle = sagittal * DEG;
  const spread = lateral * DEG;
  const reach = length * Math.cos(spread);
  return [length * Math.sin(spread), -reach * Math.cos(angle), reach * Math.sin(angle)];
}

const elbow = t => add(shoulder, arm(UA, 75 - 101 * pull(t), -5 - 4 * pull(t)));
const forearm = t => arm(1, 85 + 9 * pull(t), 1 + 1 * pull(t));
const wrist = t => add(elbow(t), forearm(t).map(x => x * FA));
const idle = {
  mode: 'free', frame: 'chest', relax: 0,
  wrist: [.245, .904, .020], finger: [.1395, -.8721, .4691],
  normal: [-.9888, -.1481, .0189], poleUp: [.238, 1.12, -.16],
};

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: {
    right: { mode: 'free', frame: 'world', wrist, finger: forearm, normal: [1, 0, 0], pole: elbow, relax: 0 },
    left: idle,
  },
  feet: {
    left: { mode: 'floor', at: [.132, .196], heading: 5, pitch: 0, poleLow: [.18, .53, .85] },
    right: { mode: 'floor', at: [-.132, -.26], heading: -7, pitch: 0, poleLow: [-.18, .53, .70] },
  },
}, { pull });

const grip = { side: 'right', dumbbell: false, cx: -.09564, cy: -.02992, r: .008, thumbXs: -.06, thumbLift: .006 };
const bandExit = -.0658;
const bandEnd = z => ({ bone: 'rightHand', offset: [grip.cx, grip.cy, z] });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });
const door = (at, size, base) => ({ type: 'wall', at, size, yaw: 180, base });
const anchor = [-.414, 1.151, 1.159];

export default {
  id: 'h-split-stance-single-arm-band-row',
  sourceBatch: 'full-body-gaps-r2-batch2',
  name: '分腿站姿单臂弹力带划船',
  nameEn: 'Split-Stance Single-Arm Band Row',
  fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  v5: { grip },
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['lats', 'upper-back', 'biceps'], side: 'right', pulseTrack: 'pull', pulseBase: .3 },
  camera: {
    dir: [-.95, .13, .43],
    fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'rightPalm', 'rightElbow'],
    pad: .22, k: .92, at: 1.9, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 780, cx: 516, cy: 541 },
  props: [
    // A separate strap exits the hinge-side seam of the closed door at lower-chest height.
    door([.035, 0, 1.189], [.86, 2.04, .055], '#b69a7d'),
    door([-.448, 0, 1.173], [.064, 2.09, .075], '#554f4a'),
    door([.518, 0, 1.173], [.064, 2.09, .075], '#554f4a'),
    door([.035, 2.043, 1.173], [1.03, .047, .075], '#554f4a'),
    door([.387, .955, 1.167], [.04, .058, .021], '#504944'),
    band([-.413, 1.151, 1.200], anchor, .013, '#28252b'),
    band(anchor, bandEnd(bandExit), grip.r, '#bb4b36'),
    band(bandEnd(bandExit), bandEnd(.018), grip.r, '#bb4b36'),
  ],
  stillAt: 1.9,
  keyFrames: [.2, .93, 1.9, 2.8, 4.2, 5.9, 8],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};
