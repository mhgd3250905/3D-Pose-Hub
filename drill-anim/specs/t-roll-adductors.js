// t-roll-adductors 泡沫轴滚压大腿内侧 (foam roller adductors, frog) · foam roller r1 (2026-12-02), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-adductors.md.
// Face down on the forearms (elbows under the shoulders, forearms flat), the foam roller lengthwise on the mat beside the right side of
// the body. The right leg is out to the side like a frog: hip turned out so the inner thigh lies on the roller, knee bent 90 deg, the
// shin back toward the feet with the foot just off the floor; the left leg lies long on the mat. Shifting the hips sideways, the body
// slides slowly so the roller travels along the inner thigh from a hand's width below the groin to a hand's width above the inner knee
// (not into the groin, not onto the knee), and back. One side shown; the app mirrors for the other. 12 s loop = 2 slow passes.
// Rounds 1-3 (2026-12-01) moved a fixed leg pose with the solver: the thigh tapers toward the knee, so it lay on the roller only at the
// groin end (18 mm off at the knee end). Now the body is placed in closed form (drill-anim/lib/foam-roller-place-r1.mjs proneFrog): per
// frame the pelvis slides so the inner-thigh skin point d below the hip is tangent to the roller (thigh depth from the V5 rest profile),
// the thigh angle follows, the shin drop is solved for the ankle height, the trunk height keeps the upper arms at their length over the
// planted elbows. World of t-roll-quads: head -X, face down, body left +Z. No solver.
import { build, keys } from '../lib/home-anim.mjs';
import { MAT, roller, STATUS } from '../lib/foam-roller-r1.mjs';
import { proneFrog, poleAt, norm, sub, r4 } from '../lib/foam-roller-place-r1.mjs';
// contact 0.17-0.30 m below the hip joint (a hand's width below the groin to above the inner knee). Round 5 started at 0.14: there the
// thigh rose 34 deg from the hip (knee joint 0.38 m above the mat), far steeper than a frog leg lying on a roller
const DUR = 12, D_GROIN = 0.17, D_KNEE = 0.30;
const d = keys([[0, D_GROIN], [0.4, D_GROIN], [3.0, D_KNEE], [3.4, D_KNEE], [5.6, D_GROIN], [6.0, D_GROIN], [6.4, D_GROIN], [9.0, D_KNEE], [9.4, D_KNEE], [11.6, D_GROIN]], DUR);
// inner-thigh depth correction against d (V5 frog thigh vs the rest profile): round 4 measured the skin 29 mm in the roller at d 0.14
// and 16 mm at d 0.28; taken out, aiming 1 mm above the roller
const CT = [[0.14, 0.0298], [0.16, 0.0287], [0.18, 0.0274], [0.2, 0.0253], [0.22, 0.0229], [0.24, 0.0205], [0.26, 0.0183], [0.28, 0.0169]];
const corr = v => { if (v <= CT[0][0]) return CT[0][1]; for (let i = 0; i < CT.length - 1; i++) if (v <= CT[i + 1][0]) return CT[i][1] + (CT[i + 1][1] - CT[i][1]) * (v - CT[i][0]) / (CT[i + 1][0] - CT[i][0]); return CT[CT.length - 1][1]; };
// right ankle 0.106 (round 4 at 0.07: right foot 16-33 mm in the floor). Round 7: the right shin points back toward the feet (knee
// angle 71-82 deg) and the left knee rests on the mat with the toes tucked, as usually taught; round 6 kept the shin perpendicular to the
// thigh (pointing out sideways, ankle 0.53-0.69 m out from the body midline) and the left leg straight down to the toes
// round 8: right ankle 0.122 and left knee joint 0.058 (round 7: right foot 13 mm in the floor, left knee 11 mm above the mat)
const F = proneFrog({ phi: 18.5, beta: 10, ankleY: 0.122, shinOut: 0.12, toeR: [0, -0.3, -1], py0: 0.165, dMid: 0.235, leftAnkleY: 0.153, leftKneeY: 0.058, leftToeDown: 55, corr });
const pose = t => F.at(d(t));
// roller centre 15 cm toward the head from the thigh contact: 30 cm of roller on the foot side of the thigh, 60 cm up beside the trunk
// (round 9 at 25 cm left 20 cm on the foot side and ran 70 cm up beside the trunk); the shin clears it by 25 mm (round 10 measure);
// round 6 put it toward the feet, under the shin
const p0 = F.at(0.235), RX = +(p0.HR[0] + p0.u[0] * 0.235 - 0.15).toFixed(4), RZ = +F.rz.toFixed(4);
const hand = side => ({ mode: 'free', frame: 'world', wrist: r4(F.W0[side]), finger: r4(norm(sub(F.W0[side], F.E0[side]))), normal: [0, -1, 0],
  pole: t => r4(poleAt(F.E0[side], pose(t).S[side], F.W0[side])) });
const foot = side => { const k = side === 'left' ? 'footL' : 'footR';
  return { mode: 'free', frame: 'world', ankle: t => r4(pose(t)[k].ankle), rot: [[t => r4(pose(t)[k].rot[0]), t => +pose(t)[k].rot[1].toFixed(3)]], pole: t => r4(pose(t)[k].pole) }; };
const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: r4(F.M[1]), front: r4(F.M[2]), rot: [] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: t => (d(t) - D_GROIN) / (D_KNEE - D_GROIN) });
export default {
  id: 't-roll-adductors', name: '泡沫轴滚压大腿内侧', nameEn: 'Foam Roller Adductors',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors'], side: 'right', pulseTrack: 'roll', pulseBase: 0.4 },
  // from above, on the frog-leg side and toward the feet, so the thigh is seen crossing the roller (round 9 looked along the thigh)
  camera: { dir: [0.55, 0.9, -0.75], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['rightElbow', 'leftElbow', 'pelvis', 'rightKnee'], blobs: [], bands: [] },
  // mat 1.0 m wide, shifted toward the frog leg: the right toes reach z -0.70 (round 8 mat edge at -0.47, foot 22 cm off it)
  props: [{ type: 'mat', at: [0.1, 0, -0.23], size: [1.83, 1.0, MAT] }, roller([RX, MAT + 0.075, RZ], 0)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [],
    allowContact: ['upperArmR|torso', 'upperArmL|torso'] },
  foamRoller: { ...STATUS },
};
