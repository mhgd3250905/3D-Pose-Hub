// vid-b-sit-fig4-right 坐姿四字拉伸·从髋前倾（正确示范） (video clip library r4, 2026-12-01; tools/vid-library-r4; hark-qua EP.03 P0).
// Not a training action: the RIGHT half of the B pair vid-b-sit-fig4-{wrong,right}. Both halves come from fig4(mode) below, so chair,
// pelvis on the seat, legs, crossed foot, hands, timing ('lean' track) and camera are identical frame by frame; ONLY the spine (hips
// hinge / waist bend / shoulders) and the head differ.
// Pose: sitting on the front half of the (armless) office chair, left foot flat, RIGHT ankle crossed over the left knee (figure 4), right
// knee falling open; both palms resting lightly on the crossed right leg (left palm on the shin by the ankle, right palm on the shin just below the knee; no pressing). Leg geometry follows the live o-seated-fig4 (crossed foot
// rotation of o-seated-fig4-sc1-ft1, thigh twist, knee pole) moved 6 cm forward, with the crossed ankle raised / moved out so the right
// shin rests ON the left knee instead of cutting into the left thigh (live o-seated-fig4: shinR|thighL -10.9 mm).
// right: long back, hinge forward ~30 deg from the hips (hips track 34 deg), chest toward the shin, head in line with the spine.
// wrong: hips almost still (5 deg), the back rounds hard (waist flexion 46 deg, V5 spreads it over its two spine segments), shoulders
//        round forward / down, chin drops to the knee (head flex 45 deg, V5 neck 45 % / head 55 %).
// The pelvis point is moved per half so the hip-joint centres (and so both legs) stay identical (see HC below).
// Timing (5 s loop): 0-0.5 tall | 0.5-1.5 lean | 1.5-3.5 hold 2 s | 3.5-4.4 back up | 4.4-5 tall. lean wraps -> frame 150 == frame 0.
// Frame: head +Y, front +Z, body left +X.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { REST, rot } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
export const DUR = 5;
export const lean = keys([[0, 0], [0.5, 0], [1.5, 1], [3.5, 1], [4.4, 0]], DUR);
const TAU = 2 * Math.PI, inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;
export const ANKLE_R = [0.045, 0.625, 0.455];
export const MODES = {
  right: { hips: 34, waist: -3, sh: [0, 0.003, -0.012], head: 0 },
  wrong: { hips: 5, waist: 46, sh: [0, -0.015, 0.025], head: 45 },
};
export const PALMS = {
  left: { palmAt: [0.0, 0.69, 0.47], finger: [-0.45, -0.25, 0.85], normal: [0, -1, 0], pole: [0.9, 0.9, 0.3] },
  right: { palmAt: [-0.31, 0.70, 0.36], finger: [-0.35, -0.3, 0.85], normal: [0, -1, 0], pole: [-0.7, 1.4, 0.2] },
};
// hip-joint centre kept identical in both halves: the right half's pelvis path + its 34 deg hinge fixes where the hip sockets are; each
// half's pelvis point = that centre minus its own rotated pelvis->hip offset, so thighs / knees / feet match frame by frame.
const OFF = REST.hip('left').map((x, i) => i === 0 ? 0 : x - REST.pelvis[i]);   // pelvis -> mid-hip (rest), x = 0
const P0 = t => [0, 0.57 - 0.005 * lean(t), 0.08 + 0.015 * lean(t)];
const HC = t => { const o = rot(OFF, [1, 0, 0], MODES.right.hips * lean(t)); return P0(t).map((x, i) => x + o[i]); };
export function fig4(mode) {
  const M = MODES[mode];
  const PEL = t => { const o = rot(OFF, [1, 0, 0], M.hips * lean(t)); return HC(t).map((x, i) => x - o[i]); };
  const P = build(DUR, {
    pelvis: t => r4(PEL(t)),
    hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(M.hips * lean(t)).toFixed(3)]] },
    chest: { waist: [[[1, 0, 0], t => +(M.waist * lean(t) - 0.8 * inhale(t)).toFixed(3)]] },
    shoulders: { shift: t => r4(M.sh.map(x => x * lean(t))) },
    hands: { left: { mode: 'free', frame: 'world', ...PALMS.left }, right: { mode: 'free', frame: 'world', ...PALMS.right } },
    feet: {
      left: { mode: 'floor', at: [0.12, 0.50], heading: 4, pitch: 0, pole: [0.2, 0.5, 1.1] },
      right: { mode: 'free', frame: 'world', ankle: ANKLE_R, rot: [[[-0.0596, 0.1773, 0.9823], 90.6375]], pole: [-0.9, 0.7, 0.36], thighTwist: 120 },
    },
    constraints: [],
    solve: { vars: [], reg: {} },
  }, { lean });
  const half = mode === 'right' ? 'right' : 'wrong';
  return {
    id: 'vid-b-sit-fig4-' + half, name: mode === 'right' ? '坐姿四字拉伸·从髋前倾（正确示范）' : '坐姿四字拉伸·弓背低头趴（错误示范）',
    nameEn: mode === 'right' ? 'Seated Figure-4, Hinge From the Hips (right)' : 'Seated Figure-4, Rounded Back (wrong)',
    modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
    timeline: { duration: DUR, tracks: P.tracks },
    pose: { base: P.base, deltas: P.deltas },
    v5: { scapulaShift: true },
    v5r2: { fps: 30, head: perFrame(DUR, t => [+(M.head * lean(t) - 0.6 * inhale(t)).toFixed(2), 0, 0]),
      hands: { left: perFrame(DUR, () => mix({ relax: 0.55, rest: 0.45 })), right: perFrame(DUR, () => mix({ relax: 0.55, rest: 0.45 })) } },
    highlight: { groups: ['glute-max'], side: 'right', pulseTrack: 'lean', pulseBase: 0.3 },
    camera: { dir: [-1, 0.1, 0], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 1, drift: 0, at: 2.5 },
    frame: { mode: 'fit', width: 560, height: 700, cx: 512, cy: 540 },
    stillAt: 2.5,
    shadow: { joints: ['leftToe', 'leftAnkle', 'pelvis'], blobs: [], bands: [] },
    props: [{ type: 'officeChair', at: [0, 0, 0.04], yaw: 0, seatY: 0.43 }],
    keyFrames: [0, 1.5, 2.5, 4],
    qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: ['handL|shinR', 'handR|shinR', 'handL|footR', 'footR|thighL'] },
    vid: { library: 'vid-library-r4', pair: 'vid-b-sit-fig4', half, status: 'draft-sample', reviewed: false, releaseEligible: false },
  };
}
export default fig4('right');
