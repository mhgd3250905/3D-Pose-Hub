// t-wall-leg-arc-swing 面墙画弧摆腿 (facing-wall cross-body leg arc swing, right leg; the App mirrors it for the left)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-wall-leg-arc-swing.md.
// 开哥 2026-11-27 22:00：面对墙站立、双手扶墙、上身微前倾、核心收紧。右腿先放到左腿前方交叉，再像踢足球兜弧线一样从左往右、向侧后上方
// 画大圆弧甩出，回到起始，反复。离墙约一臂，保证交叉时腿不碰墙。每侧 8 次。唤醒内收肌、臀中肌。（草案里「左腿贴地向内横扫」不做，
// 开哥定为右侧镜像。）
// Sandbox V5 fit (2026-11-27): wall face 0.59 m in front of the pelvis, trunk lean 20 deg -> elbows ~163 deg (no wrist clamp), crossed
// start AZ0 -37 / E0 28 -> right ankle ~5 cm left of the left ankle, toes >= 3 cm off the wall; the inner thighs touch while crossed
// (soft contact, mesh overlap ~2 cm at a third of the thigh, see standards md).
// Frame of h-wall-calf / adductors-C: facing +Z (the wall), head +Y, body left = +X. The pelvis stays square and upright (hips frame =
// rest orientation); the trunk leans a little toward the wall from the waist (WL deg); both palms on the wall a bit below shoulder
// height, shoulder-width, elbows slightly soft (about an arm's length from the wall). Standing LEFT leg: foot flat under the left hip,
// knee straight (solver: pelvis height py so the left leg reaches 177 deg). Swinging RIGHT leg: knee straight (~174 deg), a rigid leg
// on a cone about the hub v3 rest right hip: direction = angle E from straight down + azimuth AZ (0 = forward +Z, + = toward the
// body right -X, 180 = straight back). The path (u = 0..1): start crossed in front of the left leg (AZ0 < 0 = to the body left, E0),
// sweeping left -> front -> right side -> back-right and up (AZ1, E1) = one big arc, then the same arc back to the start. The foot
// stays neutral to the leg (turned with it). Loop 8 s = 3 swings of 2.667 s: 0.2 s at the start, 1.0 s out, 0.25 s at the end,
// 1.0 s back, 0.217 s.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 8;
const AZ0 = -37, E0 = 28, AZ1 = 140, E1 = 45, EMID = 21;
const WL = 20, WZ = 0.59, HY = 1.28, HXW = 0.21, FXL = 0.1, PX = 0.02;
const T = DUR / 3;
const swing = keys([[0, 0], [0.2, 0], [1.2, 1], [1.45, 1], [2.45, 0], [T, 0], [T + 0.2, 0], [T + 1.2, 1], [T + 1.45, 1], [T + 2.45, 0],
  [2 * T, 0], [2 * T + 0.2, 0], [2 * T + 1.2, 1], [2 * T + 1.45, 1], [2 * T + 2.45, 0]], DUR);
const HIP_R = [-0.0815, 0.9157, 0.0037], LEG = 0.8255;   // v3 rig rest right hip; hip -> ankle for a ~174 deg knee
// cone path: azimuth linear in u, angle from down = quadratic through (0,E0) (0.5,EMID) (1,E1) so the foot clears the floor at the front
const azAt = u => AZ0 + (AZ1 - AZ0) * u;
const eAt = u => { const a = E0, b = EMID, c = E1; return a * (1 - u) * (1 - 2 * u) + 4 * b * u * (1 - u) + c * u * (2 * u - 1); };
const dirAt = u => { const az = azAt(u) * Math.PI / 180, e = eAt(u) * Math.PI / 180; return [-Math.sin(az) * Math.sin(e), -Math.cos(e), Math.cos(az) * Math.sin(e)]; };
const ankle = t => r4(HIP_R.map((x, i) => x + LEG * dirAt(swing(t))[i]));
// foot turned with the leg: rotation taking straight down to the leg direction (axis down x dir, angle E)
const footAxis = t => { const d = dirAt(swing(t)); const ax = [-d[2], 0, d[0]]; const n = Math.hypot(...ax) || 1; return r4(ax.map(x => x / n)); };
const wallHand = s => ({ mode: 'free', frame: 'world', wrist: [sg(s) * HXW, HY, WZ - 0.030], finger: [0, 1, 0], normal: [0, 0, 1], poleUp: [sg(s) * 0.55, 0.9, -0.15] });
const P = build(DUR, {
  pelvis: [PX, 0.95, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], WL]] },
  hands: { left: wallHand('left'), right: wallHand('right') },
  feet: {
    left: { mode: 'floor', at: [FXL, 0.0], heading: 0, pitch: 0, poleLow: [0.15, 0.55, 1] },
    right: { mode: 'free', frame: 'hips', ankle, rot: [[t => footAxis(t), t => eAt(swing(t))]], poleLow: [-0.15, 0.5, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 177, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { swing });
export default {
  id: 't-wall-leg-arc-swing', name: '面墙画弧摆腿', nameEn: 'Facing-Wall Cross-Body Leg Arc Swing',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors', 'glute-med'], side: 'right', pulseTrack: 'swing', pulseBase: 0.35 },
  camera: { dir: [-0.9, 0.4, -0.5], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'rightAnkle', 'leftAnkle'], pad: 0.14, k: 1, drift: 0, at: 1.3, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 1.3,
  shadow: { joints: ['leftToe', 'leftAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'wall', at: [0, 0, WZ], yaw: 180, size: [1.3, 2.2, 0.12] }],
  keyFrames: [0.1, 0.7, 1.3],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 168 }], allowContact: [] },
  flareWarmup: { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
