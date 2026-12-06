// h-jump-rope-sim 模拟跳绳（无绳）(Imaginary Jump Rope) · fitness-r14 batch 9 (2026-12-06, sandbox draft, Hark).
// Stand tall with the feet together. Small, quick hops on the balls of the feet (3-5 cm off the floor), knees soft on landing and
// straight in the air; the upper arms stay by the sides (elbows ~100 deg) and the wrists draw small forward circles beside the hips
// as if turning a rope (one circle per hop, lowest-front point at mid-flight). No rope prop is drawn.
// Loop 6 s = four reps; one rep = two hops (beat 0.75 s, 1.5 s per rep: text.py needs one rep >= 1.5 s, see README).
// Hop mechanics of h-cross-jack / h-jumping-jack (floor feet + lift, reach constraint on the knees, solver on pelvis height).
import { build, keys, sg, norm, sub, mul } from './_home-armfix-r1.mjs';
const fps = 30, beat = 0.75, rep = 2 * beat, duration = 4 * rep;
const liftOff = 0.30, land = 0.49;                     // flight 0.19 s -> peak clearance 4.4 cm
const phase = t => ((t % beat) + beat) % beat;
function clearance(t) { const u = phase(t) - liftOff; return u > 0 && u < land - liftOff ? 0.5 * 9.81 * u * (land - liftOff - u) : 0; }
const kneeAngle = keys([[0, 162], [0.12, 160], [liftOff, 176], [0.40, 177], [land, 170], [0.62, 160]], beat);
const pitch = keys([[0, 8], [0.12, 6], [liftOff - 0.04, 16], [liftOff, 20], [0.40, 22], [land, 12], [0.62, 7]], beat);
// wrist circle (chest frame): centre beside the hip, forearm forward-out, radius 2.5 cm in the sagittal plane, forward rope turn
const UAd = norm([0.07, -0.99, 0.02]), FAd = norm([0.15, -0.14, 0.98]);
const S = s => [sg(s) * 0.187907, 1.370247, -0.004196];
const C = s => { const e = S(s).map((x, i) => x + (i === 0 ? sg(s) * UAd[0] : UAd[i]) * 0.2568);
  return e.map((x, i) => x + (i === 0 ? sg(s) * FAd[0] : FAd[i]) * 0.2280); };
const R = 0.025, mid = (liftOff + land) / 2;
const ang = t => 2 * Math.PI * ((phase(t) - mid) / beat) + Math.PI;   // pi (bottom) at mid-flight
const wrist = s => t => { const c = C(s), a = ang(t); return [c[0], c[1] + R * Math.cos(a), c[2] + R * Math.sin(a)]; };
const fing = s => t => { const w = wrist(s)(t), e = S(s).map((x, i) => x + (i === 0 ? sg(s) * UAd[0] : UAd[i]) * 0.2568);
  return norm(sub(w, e)); };
const palm = s => t => { const f = fing(s)(t), x = [-sg(s), 0, 0], d = x[0] * f[0];
  return norm(sub(x, mul(f, d))); };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: wrist(s), finger: fing(s), normal: palm(s), poleUp: [sg(s) * 0.05, 0.25, -1] });
const foot = s => ({ mode: 'floor', at: t => [sg(s) * 0.07, 0.0015 * pitch(t)], heading: sg(s) * 5, pitch, lift: clearance,
  pole: [sg(s) * 0.10, 0.48, 0.75] });
const A = build(duration, {
  pelvis: t => [0, 0.86 + clearance(t), -0.024], hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['leftLeg', 'rightLeg'].map(limb => ({ type: 'reach', limb, angle: kneeAngle, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { hop: t => clearance(t) / 0.044 });
export default {
  id: 'h-jump-rope-sim', name: '模拟跳绳（无绳）', nameEn: 'Imaginary Jump Rope',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: A.base, deltas: A.deltas },
  timeline: { duration, tracks: A.tracks },
  highlight: { groups: ['calves', 'quadriceps', 'forearms'], side: 'both', pulseTrack: 'hop', pulseBase: 0.35 },
  camera: { dir: [0.45, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, at: 0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0,
  keyFrames: [0, 0.3, 0.4, 0.55],
  qa: { pins: [], straight: [], allowContact: [] },
};
