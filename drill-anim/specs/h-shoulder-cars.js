// h-shoulder-cars 站姿肩关节控制画圈 · antigravity/fitness-b4
// Tall standing, trunk stationary (zero twist/lean), left hand on hip, right straight arm performs controlled full shoulder circle:
// forward -> overhead -> palm flips outward (external rotation at top) -> sweep down behind back (8 s), then reverse circle (8 s). Total 16 s.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV } from './_fb4a-body.mjs';

const DUR = 16.0;
const ANKLE_Y = 0.0842;
const STANCE_R = reach(TH, SH, 176);
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STANCE_R));
const ARM_R = reach(UA, FA, 170);
const S_R = add([0, PY0, 0], sub(REST.shoulder('right'), REST.pelvis));

// Circle angle theta(t): 0..8s goes 8 deg -> 360+8 deg (forward +Z -> overhead +Y -> backward -Z -> side down);
// 8..16s goes cleanly backward 368 deg -> 8 deg!
function phaseAt(t) {
  if (t < 0.4) return { th: 8, flip: 0 };
  if (t < 7.6) {
    const u = ez((t - 0.4) / 7.2);
    // Flip palm from medial/internal -> outward (external rotation) smoothly as arm passes overhead (theta ~ 140..220 deg)
    const flip = ez((u - 0.32) / 0.28);
    return { th: 8 + 360 * u, flip };
  }
  if (t < 8.4) return { th: 8, flip: 1 };
  if (t < 15.6) {
    const u = ez((t - 8.4) / 7.2);
    const flip = 1 - ez((u - 0.40) / 0.28);
    return { th: 8 + 360 * (1 - u), flip };
  }
  return { th: 8, flip: 0 };
}

function rightHand(t) {
  const { th, flip } = phaseAt(t);
  const rad = th * Math.PI / 180;
  // Lateral clearance psi (~16 deg outward -> 24 deg behind torso so straight arm cleanly clears hip and head!)
  const behind = Math.max(0, -Math.sin(rad));
  const psi = (14 + 12 * behind) * Math.PI / 180;
  // Direction vector in world: 0 = down [0, -1, 0], 90 = front [0, 0, +1], 180 = up [0, +1, 0], 270 = back [0, 0, -1]
  const sag = [0, -Math.cos(rad), Math.sin(rad)];
  const dir = nrm([-Math.sin(psi), sag[1] * Math.cos(psi), sag[2] * Math.cos(psi)]);
  const W = add(S_R, mul(dir, ARM_R));
  // Smooth axial hand rotation around `dir`: palm starts facing medially (+X inward), flips ~140 deg at overhead to face outward/forward
  const med = sub([1, 0, 0], mul(dir, dir[0]));
  const m0 = nrm(Math.hypot(...med) > 0.1 ? med : [0, 0, 1]);
  const nRaw = rotV(m0, dir, -145 * flip); // negative palm-normal = palm face rotates medially -> outward/backward clearly
  const normal = nrm(mul(nRaw, -1));       // remember hand palm faces OPPOSITE `normal`
  const pole = add(S_R, add(mul(dir, 0.22), [-0.14, 0.08 * Math.sin(rad), -0.14 * Math.cos(rad)]));
  return { wrist: W.map(v => +v.toFixed(5)), finger: dir.map(v => +v.toFixed(5)), normal: normal.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)) };
}

const P = build(DUR, {
  pelvis: [0, +PY0.toFixed(5), 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [] },
  chest: { waist: [] },
  hands: {
    // Left hand resting lightly on left hip (akimbo)
    left: { mode: 'free', frame: 'hips', relax: 0, wrist: [0.165, 1.045, -0.01], finger: [-0.25, -0.95, 0.18], normal: [-1, 0.15, 0], pole: [0.36, 1.12, -0.18] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => rightHand(t).wrist, finger: t => rightHand(t).finger, normal: t => rightHand(t).normal, pole: t => rightHand(t).pole },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: [0.10, ANKLE_Y, 0], rot: [[[0, 1, 0], 4]], pole: [0.11, 0.50, 0.90] },
    right: { mode: 'free', frame: 'world', ankle: [-0.10, ANKLE_Y, 0], rot: [[[0, 1, 0], -4]], pole: [-0.11, 0.50, 0.90] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { car: t => phaseAt(t).th / 368 });

const handOpen = perFrame(DUR, () => SHAPES.open);
const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-shoulder-cars',
  name: '站姿肩关节控制画圈',
  nameEn: 'Standing Shoulder CARs',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handOpen } },
  highlight: { groups: ['deltoids', 'rotator-cuff'], side: 'right', pulseTrack: 'car', pulseBase: 0.3 },
  camera: { dir: [-1, 0.16, 0.25], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.14, k: 1.0, drift: 0, at: 3.8, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 820, cx: 512, cy: 520 },
  stillAt: 3.8,
  props: [],
  keyFrames: [0.1, 2.2, 3.8, 5.8],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 170 }],
    allowContact: [],
  },
};
