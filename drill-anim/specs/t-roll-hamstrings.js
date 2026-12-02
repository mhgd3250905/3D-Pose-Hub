// t-roll-hamstrings 泡沫轴滚压大腿后侧 (foam roller hamstrings) · foam roller r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-hamstrings.md.
// Sitting tall with the foam roller across the mat under both thighs, legs long and together, hands flat on the mat behind the hips
// (fingers toward the feet, arms straight), hips lifted off the mat so the weight rests on the hands and the roller. Pushing with the
// hands, the body slides slowly so the roller travels from just below the sit bones down to just above the backs of the knees (not into
// the knee crease), and back. 12 s loop = 2 slow passes: top 0-0.4 s, roll to above the knees 0.4-3.0 s, pause, back 3.4-5.6 s, pause.
// Hands as in h-tabletop-r4 (the production revision: arm rolls of its ROM fix kept). Round 2: the legs lie nearly flat across the
// roller, sloping 10 deg down to the heels, independent of the trunk lean (round 1 kept them in line with the leaning trunk, so the
// feet went 25 cm into the floor). drill-anim/lib/foam-roller-r1.mjs legsOnRoller gives the hip-joint target (back of the thigh on
// the roller at d below the hip) and straight free legs to match; the solver (px, py, h0) puts the hips there with both arms straight.
// Head -X, chest up (+Y), body left -Z.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT, legsOnRoller, roller, STATUS } from '../lib/foam-roller-r1.mjs';
const DUR = 12, RX = 0.58, D_TOP = 0.10, D_KNEE = 0.32;
const d = keys([[0, D_TOP], [0.4, D_TOP], [3.0, D_KNEE], [3.4, D_KNEE], [5.6, D_TOP], [6.0, D_TOP], [6.4, D_TOP], [9.0, D_KNEE], [9.4, D_KNEE], [11.6, D_TOP]], DUR);
const floorHand = (z, side) => ({ mode: 'floor', at: [0, z], finger: [1, 0], poleUp: [side === 'right' ? -0.3 : 0.3, 1.05, -0.35],
  upperArmTwist: side === 'right' ? -60 : 60, elbowTwist: side === 'right' ? 0 : -340 });
const L = t => legsOnRoller(RX, d(t), 'back');
const r4 = a => a.map(x => +x.toFixed(4));
const foot = side => ({ mode: 'free', frame: 'world', ankle: t => r4(L(t).foot(side).ankle), rot: L(0).foot(side).rot, pole: t => r4(L(t).foot(side).pole) });
const P = build(DUR, {
  pelvis: [0.30, 0.20, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -20]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  // shoulders pressed down away from the ears (scapular depression, chest frame -Y; drawn by V5 v5.scapulaShift). Round 2 had no
  // depression: on straight arms behind the trunk the shoulders read as shrugged (round 2 preview, 2026-12-01)
  shoulders: { shift: [0, -0.02, 0] },
  hands: { right: floorHand(0.2, 'right'), left: floorHand(-0.2, 'left') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'reach', limb: 'rightArm', angle: 176, weight: 4 }, { type: 'reach', limb: 'leftArm', angle: 176, weight: 4 },
    ...['leftHip', 'rightHip'].flatMap(j => [{ type: 'joint', joint: j, axis: [1, 0, 0], value: t => +L(t).hip[0].toFixed(4), weight: 6 },
      { type: 'joint', joint: j, axis: [0, 1, 0], value: t => +L(t).hip[1].toFixed(4), weight: 6 }]),
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { roll: t => (d(t) - D_TOP) / (D_KNEE - D_TOP) });
export default {
  id: 't-roll-hamstrings', name: '泡沫轴滚压大腿后侧', nameEn: 'Foam Roller Hamstrings',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // chin tucked, eyes toward the feet (V5 head flexion 40 deg): with the head in line with the leaning trunk the face pointed 57 deg up
  // and the head read as tipped back (round 2 preview, 2026-12-01); the neck should stay neutral-to-tucked, never extended
  v5r2: { fps: 30, head: perFrame(DUR, () => [40, 0, 0]) },
  highlight: { groups: ['hamstrings'], side: 'both', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [-0.3, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee'], pad: 0.12, k: 0.72, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 530 },
  stillAt: 3.0,
  shadow: { joints: ['rightPalm', 'leftPalm', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.45, 0, 0], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [{ j: 'knee.right', min: 170 }, { j: 'knee.left', min: 170 }, { j: 'elbow.right', min: 168 }, { j: 'elbow.left', min: 168 }],
    allowContact: ['thighL|thighR', 'shinL|shinR'] },
  foamRoller: { ...STATUS },
};
