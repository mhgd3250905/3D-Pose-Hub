// h-wall-leg-swing-fb 扶墙前后摆腿 (Wall-Supported Front-Back Leg Swing, right leg; the App mirrors it for the left) · fitness-b1
// (2026-12-04, sandbox draft). Standing side-on to the wall, the LEFT palm flat on the wall at about shoulder height, the right arm
// hanging relaxed. The standing left leg stays straight with the foot flat; the right leg swings like a pendulum in the sagittal
// plane: forward-up to ~65 deg, back through the bottom (the knee softens a little there so the toes clear the floor) to ~35 deg
// behind, about 1 s per stroke. The pelvis tips back a few degrees at the front of the swing and forward at the back (real hip
// mechanics), the trunk stays tall, neck neutral. Frame of t-wall-leg-arc-swing: facing +Z, head +Y, body left = +X (wall side).
// Loop 8 s: 0.3 s still, 3 forward / back swings, ease back to standing.
import { build, keys, r4 } from '../lib/home-anim.mjs';
const DUR = 8, D2R = Math.PI / 180;
const HIP_R = [-0.0815, 0.9157, 0.0037], LEG = 0.8255;   // v3 rig rest right hip; hip -> ankle for a ~174 deg knee (t-wall-leg-arc-swing)
const WX = 0.72, HY = 1.26;
// swing angle (deg, + = forward); cosine-eased between the turning points (pendulum: zero speed at the ends, fastest at the bottom)
const th = keys([[0, 0], [0.3, 0], [1.1, 55], [2.1, -32], [3.1, 65], [4.1, -36], [5.1, 65], [6.1, -36], [7.0, 35], [7.7, 0]], DUR);
const dip = a => Math.exp(-((a / 13) ** 2));                     // near the bottom of the arc only (r2: straight leg at both ends)
const moving = t => Math.min(1, Math.abs(th(t)) / 8 + (t > 0.3 && t < 7.7 ? 1 : 0));
const legLen = t => LEG - 0.02 * dip(th(t)) * moving(t);        // the knee softens through the bottom (toe clearance)
const ankle = t => { const a = th(t) / 1.1 * D2R,   // hips frame: the pelvis tilt adds ~10 % to the world swing
  L = legLen(t); return r4([HIP_R[0], HIP_R[1] - L * Math.cos(a), HIP_R[2] + L * Math.sin(a)]); };
const pf = t => { const a = th(t); return 8 * Math.min(1, Math.max(0, a / 20)) - 12 * Math.min(1, Math.max(0, -a / 20)); };   // flat when standing / behind (toe clearance), a little pointed in front   
const tilt = t => -0.10 * th(t);                                  // pelvis tilt about +X (deg): back at the front swing, forward at the back
const wallHand = { mode: 'free', frame: 'world', wrist: [WX - 0.030, HY, 0.02], finger: [0, 1, 0.15], normal: [1, 0, 0], poleUp: [0.2, -0.6, -0.8] };
const freeHand = { mode: 'free', frame: 'world', wrist: [-0.24, 0.91, 0.06], finger: [0, -1, 0.1], normal: [-1, 0, 0], poleUp: [-0.6, 0.2, -0.6] };
const P = build(DUR, {
  pelvis: [0.02, 0.95, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], tilt]] },
  // r2 (Hark review: back swing too small): back to ~35 deg; the trunk leans forward a little with it (<= ~5 deg, no low-back arch)
  chest: { waist: [[[1, 0, 0], t => -tilt(t) + 0.14 * Math.max(0, -th(t))], [[0, 0, 1], -4]] },
  hands: { left: wallHand, right: freeHand },
  feet: {
    left: { mode: 'floor', at: [0.10, 0.0], heading: 0, pitch: 0, poleLow: [0.15, 0.55, 1] },
    right: { mode: 'free', frame: 'hips', ankle, rot: [[[1, 0, 0], pf], [[1, 0, 0], t => -th(t) / 1.1]], poleLow: [-0.1, 0.5, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 177, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { swing: t => Math.min(1, Math.abs(th(t)) / 60) });
export default {
  id: 'h-wall-leg-swing-fb', name: '扶墙前后摆腿', nameEn: 'Wall-Supported Front-Back Leg Swing',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-flexors', 'hamstrings', 'glutes'], side: 'right', pulseTrack: 'swing', pulseBase: 0.3 },
  camera: { dir: [-1, 0.2, 0.25], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightAnkle', 'leftAnkle'], pad: 0.12, k: 1, drift: 0, at: 3.1, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.1,
  props: [{ type: 'wall', at: [WX, 0, 0], yaw: -90, size: [1.4, 2.0, 0.12] }],
  keyFrames: [0.1, 3.1, 3.6, 4.1],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }], allowContact: [] },
};
