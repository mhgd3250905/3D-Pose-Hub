// h-db-floor-pullover 仰卧屈膝哑铃上拉 · antigravity/fitness-b4
// Supine on mat, knees bent, low back flat on mat (no arch). Both open hands cup the top plate of ONE dumbbell over the chest
// with constant slight elbow bend (~156 deg), lower in an arc overhead until upper arms come near the mat without touching dumbbell to floor,
// hold 1 s, pull back (tempo 3-1-2).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES, mix } from '../lib/flare2-r3.mjs';
import { UA, FA, sg, add, sub, mul, nrm, cross, ez, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 7.0;
// Tempo 3-1-2: 0.5s top -> 3.0s lower overhead -> 1.0s bottom hold -> 2.0s pull up -> 0.5s top
const uOf = t => {
  if (t < 0.5 || t > 6.5) return 0;
  if (t < 3.5) return ez((t - 0.5) / 3.0);
  if (t < 4.5) return 1;
  return 1 - ez((t - 4.5) / 2.0);
};

// Supine pose on mat (same frame as h-v-up / h-db-floor-press: head -X, face up +Y, body left -Z)
const pelPos = [0, 0.115, 0];
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -2]] };
const waist = [[[0, 0, 1], -2]];
const X = bodyX(pelPos, hips, waist);
const S_L = X.shoulder('left'), S_R = X.shoulder('right');
const S_MID = mul(add(S_L, S_R), 0.5);

// Constant arm-circle reach from midline/shoulder: upper arms slightly flexed, forearm continues with ~24 deg elbow flex (~156 deg elbow angle)
const ELB_FLEX = 24 * Math.PI / 180;
// Effective vector along elbow->wrist relative to shoulder->elbow direction, rotated in sagittal XY plane
// At u=0: arm points vertically UP (+Y: angle 90 deg from +X toward head -X, i.e. slightly chestward 82 deg).
// At u=1: upper arm lowers toward head (-X) stopping cleanly at ~165 deg (near mat without hitting mat or dumbbell hitting floor!).
const PHI0 = 82, PHI1 = 162;

function armTargets(side, t) {
  const u = uOf(t);
  const phiDeg = PHI0 + (PHI1 - PHI0) * u;
  const phi = phiDeg * Math.PI / 180;
  // Direction from shoulder toward chest(+X)/up(+Y)/head(-X) in XY plane
  const uDir = [Math.cos(phi), Math.sin(phi), 0];
  // Slight inward convergence from shoulder z (±0.188) toward dumbbell cup width (±0.038)
  const S = side === 'left' ? S_L : S_R;
  const elbZ = S[2] * 0.58;
  const wristZ = sg(side) * (-0.036); // body left = -Z, so left = -0.036, right = +0.036
  // Forearm angled slightly further back by ELB_FLEX toward -X / +Y
  const fPhi = phi + ELB_FLEX;
  const fRaw = [Math.cos(fPhi), Math.sin(fPhi), 0];
  // Compute shoulder->elbow (UA) and elbow->wrist (FA) cleanly in 3D
  const elbDir = nrm([uDir[0], uDir[1], (elbZ - S[2]) / UA]);
  const E = add(S, mul(elbDir, UA));
  const foreDir = nrm([fRaw[0], fRaw[1], (wristZ - E[2]) / FA]);
  const W = add(E, mul(foreDir, FA));
  // Radial upward direction away from arm pivot (fingers point radially upward/outward along foreDir, palms face inward+upward cradling plate)
  const fHand = nrm([Math.cos(fPhi - 0.15), Math.sin(fPhi - 0.15), -sg(side) * 0.15]);
  // Normal of palm faces DOWN/OUTWARD (-normal = palm face -> UP toward dumbbell plate + inward toward midline!)
  const radOut = [-Math.cos(fPhi - 0.15), -Math.sin(fPhi - 0.15), 0];
  // In engine, palm faces opposite `normal`: so `normal` points away from dumbbell (-armDir + outward Z)
  const nHand = nrm(sub(mul(radOut, 0.82), [0, 0, sg(side) * (-0.57)]));
  // Elbow pole points toward head/floor behind elbow so elbows stay bent slightly down toward floor/out
  const pole = add(E, [Math.cos(phi - 1.3) * 0.30, Math.sin(phi - 1.3) * 0.30, sg(side) * (-0.08)]);
  return { wrist: W.map(v => +v.toFixed(5)), finger: fHand.map(v => +v.toFixed(5)), normal: nHand.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)), E, W };
}

const P = build(DUR, {
  pelvis: pelPos,
  hips,
  chest: { waist },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: t => armTargets('left', t).wrist, finger: t => armTargets('left', t).finger, normal: t => armTargets('left', t).normal, pole: t => armTargets('left', t).pole },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => armTargets('right', t).wrist, finger: t => armTargets('right', t).finger, normal: t => armTargets('right', t).normal, pole: t => armTargets('right', t).pole },
  },
  feet: {
    left: { mode: 'floor', at: [0.49, -0.105], heading: 90, pitch: 0, poleLow: [0.08, 0.60, 0.80] },
    right: { mode: 'floor', at: [0.49, 0.105], heading: 90, pitch: 0, poleLow: [-0.08, 0.60, 0.80] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { pull: uOf });

// Softly cupped fingers cradling the dumbbell plate
const cuppedHand = perFrame(DUR, () => mix({ relax: 0.6, rest: 0.4 }));

export default {
  id: 'h-db-floor-pullover',
  name: '仰卧屈膝哑铃上拉',
  nameEn: 'Dumbbell Floor Pullover',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: cuppedHand, right: cuppedHand } },
  highlight: { groups: ['latissimus', 'pectorals'], side: 'both', pulseTrack: 'pull', pulseBase: 0.3 },
  camera: { dir: [0, 0.18, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 700, cx: 512, cy: 550 },
  stillAt: 4.0,
  props: [
    { type: 'mat', at: [0.05, 0, 0], size: [1.95, 0.9, 0.006] },
    // Single dumbbell centered between both cupped palms; follow average hand position + tilted shaft along arm direction
    // Wait: follow doesn't rotate with the arm! Attach to rightHand centered toward midline (0 in Z via bone local offset calibrated in check)
    { type: 'dumbbell', length: 0.28, plate: 0.062, attach: 'rightHand', offset: [-0.048, -0.0363, -0.0011], rot: [[[0.9908, 0.129, -0.0411], 93.181]] },
  ],
  keyFrames: [0.2, 2.0, 4.0, 5.5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
};
