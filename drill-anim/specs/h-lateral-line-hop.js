// h-lateral-line-hop 双脚左右跳线 (Lateral Line Hop) · fitness-r14 batch 13 (Hark 第 26 批, 2026-12-06, sandbox draft).
// Feet together, knees soft, chest facing forward. Small quick hops on the balls of both feet sideways over an imagined line, about
// 28 cm to the left, then back to the right; knees near straight in the air and soft on landing, light landings. Upper arms by the
// sides, elbows bent about 90 deg, hands relaxed in front of the waist (held still). No line is drawn on the floor.
// Loop 3 s = two reps; one rep = hop left + hop right (beat 0.75 s, rep 1.5 s; same counting as h-jump-rope-sim: text.py needs a rep
// >= 1.5 s). Hop mechanics of h-jump-rope-sim / h-jumping-jack (floor feet + lift, reach constraint on the knees, solver on pelvis
// height); the whole body shifts sideways during the flight. Frame: facing +Z, head +Y, body left +X.
import { build, keys, sg, norm, sub, mul } from './_home-armfix-r1.mjs';
const fps = 30, beat = 0.75, rep = 2 * beat, duration = 2 * rep;
const liftOff = 0.25, land = 0.50, HALF = 0.14;           // flight 0.25 s -> peak clearance 7.7 cm
const phase = t => ((t % beat) + beat) % beat;
function clearance(t) { const u = phase(t) - liftOff; return u > 0 && u < land - liftOff ? 0.5 * 9.81 * u * (land - liftOff - u) : 0; }
const kneeAngle = keys([[0, 160], [0.12, 158], [liftOff, 174], [0.31, 176], [0.44, 176], [land, 168], [0.62, 158]], beat);
const pitch = keys([[0, 8], [0.12, 6], [liftOff - 0.04, 16], [liftOff, 20], [0.38, 22], [land, 12], [0.62, 7]], beat);
// side position of the body (x, + = body left): right side -> left side in the first flight, back in the second
const cx = keys([[0, -HALF], [liftOff, -HALF], [land, HALF], [beat + liftOff, HALF], [beat + land, -HALF]], rep);
// arms: upper arm by the side, forearm forward, elbow ~90 deg, hands still in front of the waist (h-jump-rope-sim arm frame)
const UAd = norm([0.07, -0.99, 0.02]), FAd = norm([0.18, -0.10, 0.98]);
const S = s => [sg(s) * 0.187907, 1.370247, -0.004196];
const E = s => S(s).map((x, i) => x + (i === 0 ? sg(s) * UAd[0] : UAd[i]) * 0.2568);
const W = s => E(s).map((x, i) => x + (i === 0 ? sg(s) * FAd[0] : FAd[i]) * 0.2280);
const fing = s => norm(sub(W(s), E(s)));
const palm = s => { const f = fing(s), x = [-sg(s), 0, 0], d = x[0] * f[0]; return norm(sub(x, mul(f, d))); };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: W(s), finger: fing(s), normal: palm(s), poleUp: [sg(s) * 0.05, 0.25, -1] });
const foot = s => ({ mode: 'floor', at: t => [cx(t) + sg(s) * 0.07, 0.0015 * pitch(t)], heading: sg(s) * 5, pitch, lift: clearance,
  pole: t => [cx(t) + sg(s) * 0.10, 0.48, 0.75] });
const A = build(duration, {
  pelvis: t => [cx(t), 0.86 + clearance(t), -0.024], hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['leftLeg', 'rightLeg'].map(limb => ({ type: 'reach', limb, angle: kneeAngle, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { hop: t => clearance(t) / 0.077 });
export default {
  id: 'h-lateral-line-hop', name: '双脚左右跳线', nameEn: 'Lateral Line Hop',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: A.base, deltas: A.deltas },
  timeline: { duration, tracks: A.tracks },
  highlight: { groups: ['calves', 'quadriceps', 'hip-abductors'], side: 'both', pulseTrack: 'hop', pulseBase: 0.35 },
  camera: { dir: [0.25, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, at: 0.375, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0.375,
  keyFrames: [0, 0.375, 0.6, 1.125],
  qa: { pins: [], straight: [], allowContact: [] },
};
