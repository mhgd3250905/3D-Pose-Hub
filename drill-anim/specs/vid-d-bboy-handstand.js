// vid-d-bboy-handstand Breaking 科普静态姿态 No.5：双手倒立（freestanding handstand，不靠墙）(video clip library r7, 2026-12-02;
// tools/vid-library-r7/vid-d-bboy-handstand-*). A STATIC still for the video library (not a training action, not in any App / pack); one
// pose held for the whole 1 s loop, rendered from the baby-freeze cameras (q34 / side). New file; nothing else changed.
// Pose: freestanding two-hand handstand, balanced on the hands alone (no wall, no mat: floor y = 0).
//   - hands shoulder width, palms flat on the floor (hub 'floor' hand: palm plane on y = 0), fingers spread (V5r2 SPREAD hand), wrists
//     ~90 deg extended (the forearm is near vertical over a flat palm);
//   - fingers point to the body's BACK side, thumbs inside: the anatomical handstand hand (arms overhead, elbow pits forward), the same
//     hand convention as the accepted t-wall-handstand-hold (2026-11-20 开哥「手的朝向不对」 fix: fingers toward the chest side puts the
//     thumbs outside = hands turned round). "Fingers forward" = the direction the performer faced before kicking up = the side the body
//     would overbalance to (the back side); FIN -6 asks the V5 middle finger ~8 deg turned out (FIN 0 reads ~14 deg);
//   - arms straight and locked (reach 179 deg), shoulders fully open and elevated (arms by the ears; v5.scapulaShift + shoulders.shift);
//   - one near-straight line wrists -> shoulders -> hips -> ankles (no deliberate arch: chest waist 0, PT 0; the V5 rest posture leaves
//     the hips ~16 mm toward the chest side of the wrist-ankle line = a slight natural arch), legs together and straight (thighs
//     touching, shoes ~4 mm apart), toes pointed (PF);
//   - head extended (V5r2 head flex -55: 45 % neck / 55 % head) so the eyes look at the floor just in front of the hands, ears by the arms;
//   - balance: the whole line leans LEAN deg toward the fingers so the centre of mass projects over the palm polygon near its middle
//     (margin in tools/vid-library-r7/vid-d-bboy-handstand.selfcheck.json).
// World: chest / belly toward -X (the q34 camera side), back and fingers toward +X, body left = -Z (away from the side camera), head down.
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';

export const DUR = 1;
export const HS = /*KNOBS*/{
  LEAN: 3.0,          // deg: the body line tipped from vertical toward the fingers (+X), feet over the finger side
  HX: 0.19,           // m: wrist half spacing (shoulder width: hub shoulder joints +-0.188)
  SX: 0.0,            // m: shoulder centre x minus wrist x (solved by the line: SX = shoulder-to-wrist height * tan(LEAN) + SX0)
  SX0: 0.0,           // m: extra shoulder offset beyond the straight line (+ = toward the fingers = shoulders past the hands)
  FIN: -6,           // finger turn-out ask (hub palm axis; the V5 middle finger reads ~13 deg further out, see t-wall-handstand-hold)
  SHIFT: 0.03,        // m: scapular elevation (shoulders pushed toward the floor, chest frame +Y)
  PT: 0,              // deg: posterior pelvic tilt (pubis toward the ribs), legs kept on the line (0 = off; the chest follows the pelvis)
  WAIST: 0,           // deg: chest vs pelvis bend about the body's left axis (sign measured, see SELFCHECK); 0 = straight
  ANK: 0.062,         // m: ankle half spacing (legs together: inner shoe edges just apart)
  PF: 60,             // deg: foot plantar flexion vs the standing rest (toes pointed)
  REACH: 179,         // deg: arm reach constraint (shoulder-elbow-wrist straightness ask)
  HEAD: [-55, 0, 0],  // v5r2 head [flex, lat, rot] deg (- = extension: eyes toward the floor just in front of the hands)
}/*KNOBS*/;

const D2R = Math.PI / 180;
export function makePose(K) {
  // hips frame: rest +Y (toward the head) = world -Y, rest +Z (front) = world -X; then the line leans: rotation about world +Z by +LEAN
  // turns world +Y (toward the feet) toward -X... so use -LEAN to send the feet toward +X (fingers)
  const lean = [[0, 0, 1], -K.LEAN];
  const tilt = [[0, 0, -1], -K.PT];   // body left = world -Z; posterior tilt = pelvis rotates "backward" about the left axis
  const up = rot(rot([0, -1, 0], ...tilt), ...lean), front = rot(rot([-1, 0, 0], ...tilt), ...lean);
  // shoulder centre over the wrists along the leaning line: shoulder height above the wrists ~ arm reach + palm (0.52 m)
  const SXL = 0.52 * Math.tan(K.LEAN * D2R) + (K.SX0 || 0) + (K.SX || 0);
  const fin = [1, 0], hand = sg => ({ mode: 'floor', at: [0, sg * -K.HX], finger: r4([Math.cos(K.FIN * D2R), sg * -Math.sin(K.FIN * D2R)]),
    poleUp: [sg * 0.9, 0, 0.72], upperArmTwist: sg * -140, elbowTwist: sg * -140 });
  // legs straight on the line: the rest standing ankle carried by the hips, then the posterior tilt taken back at the hips (rotation
  // about the hip centre by +PT about the body left axis, world) so hip -> ankle stays on the line; toes pointed about the left axis
  const leftAx = rot(rot([0, 0, -1], ...tilt), ...lean);
  const HIP = [0.081543, 0.91573807, 0.0036963];
  const foot = sg => { const a0 = [sg * K.ANK, 0.09, -0.02], h = [sg * HIP[0], HIP[1], HIP[2]];
    const a = rot([a0[0] - h[0], a0[1] - h[1], a0[2] - h[2]], [1, 0, 0], K.PT).map((x, i) => x + h[i]);   // hip extension PT (rest frame)
    return { mode: 'free', frame: 'hips', ankle: r4(a), rot: [[r4(leftAx), K.PF + K.PT]], poleLow: [sg * 0.05, 0.5, 1.0] }; };
  const desc = {
    pelvis: [0.3, 1.3, 0],
    hips: { up: r4(up), front: r4(front) },
    chest: { waist: [[r4(leftAx), K.WAIST]] },   // engine: waist bend in WORLD axes -> about the body's left axis (+ = toward the chest side)
    shoulders: { shift: [0, K.SHIFT, 0] },
    hands: { left: hand(1), right: hand(-1) },
    feet: { left: foot(1), right: foot(-1) },
    constraints: [
      { type: 'reach', limb: 'leftArm', angle: K.REACH, weight: 10 }, { type: 'reach', limb: 'rightArm', angle: K.REACH, weight: 10 },
      { type: 'joint', joint: 'pelvis', axis: [0, 0, 1], value: 0.0, weight: 1 },
      { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: SXL, weight: 2 },
    ],
    solve: { vars: ['px', 'py', 'pz'], reg: { px: 0.05, py: 0.05, pz: 0.2 } },
  };
  return { desc, SXL, up, front, leftAx };
}
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand (fingers spread)
// probes: globalThis.__hsVariants = [knob overrides per frame] turns every pose value into a per-frame track (as vid-d-baby-freeze-v5.js)
const VARS = globalThis.__hsVariants || null;
const fnLeaves = (node, get) => typeof node === 'number' ? (t => get(t)) : Array.isArray(node) ? node.map((x, i) => typeof x === 'string' ? x : fnLeaves(x, t => get(t)[i]))
  : (node && typeof node === 'object') ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, typeof v === 'string' ? v : fnLeaves(v, t => get(t)[k])])) : node;
export function makeSpec(K0, meta) {
  const KAt = t => VARS ? { ...K0, ...VARS[Math.min(VARS.length - 1, Math.round(t * 30))] } : K0;
  const memo = new Map(), descAt = t => { const k = Math.round(t * 30); if (!memo.has(k)) memo.set(k, makePose(KAt(t)).desc); return memo.get(k); };
  const P = build(DUR, VARS ? fnLeaves(makePose(K0).desc, descAt) : makePose(K0).desc, { hold: () => 0 });
  return {
    ...meta,
    modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
    timeline: { duration: DUR, tracks: P.tracks },
    pose: { base: P.base, deltas: P.deltas },
    v5: { scapulaShift: true, groundShadow: false },
    v5r2: { fps: 30, head: perFrame(DUR, t => KAt(t).HEAD), hands: { left: perFrame(DUR, () => SPREAD), right: perFrame(DUR, () => SPREAD) } },
    highlight: { groups: ['deltoids', 'triceps'], side: 'both', pulseAt: [], pulseBase: 0.3 },
    camera: { dir: [-0.62, 0.38, 0.69], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 0 },
    frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
    stillAt: 0,
    shadow: { joints: [], blobs: [], bands: [] },
    props: [],
    keyFrames: [0],
    qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
      straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }, { j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
      allowContact: ['upperArmR|torso', 'upperArmL|torso', 'thighL|thighR'] },
    vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
  };
}

export default makeSpec(HS, { id: 'vid-d-bboy-handstand', name: 'Breaking 科普静态姿态 No.5：双手倒立（不靠墙，直臂顶肩，身体一条直线）', nameEn: 'Breaking basics still No.5: freestanding two-hand handstand (no wall, straight arms, open shoulders, hollow straight line)' });
