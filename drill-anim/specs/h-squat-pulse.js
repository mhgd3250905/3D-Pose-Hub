// h-squat-pulse 深蹲脉冲 (Squat Pulse) · fitness-r14 batch 9 (2026-12-06, sandbox draft, Hark).
// Bodyweight-squat stance of h-squat (feet a little wider than the hips, toes out 10 deg, heels flat throughout), arms reaching
// forward to about shoulder height for balance. Sit down to thighs about parallel and stay low: small up-and-down pulses (pelvis
// rises ~10 cm and sinks back) without standing up between them. One rep = one pulse. The loop stays in the bottom range (no
// standing phase, like w-wall-sit / h-horse-stance); standing up after the last pulse is written in the text, not animated.
// Loop 8 s = five reps of 1.6 s: rise 0.15-0.80, brief top 0.80-0.95, sink 0.95-1.60. Facing +Z, head +Y, body left +X.
import { build, keys, sg, r4, armWrist, armDir } from './_home-armfix-r1.mjs';
const fps = 30, REP = 1.6, duration = 5 * REP;
const K = pts => { const f = keys(pts, REP); return t => f(((t % REP) + REP) % REP); };
const p = K([[0, 0], [0.15, 0], [0.80, 1], [0.95, 1], [1.60, 0]]);      // 0 = bottom (thighs ~parallel), 1 = top of the pulse
const BOT = [0, 0.535, -0.13], UP = [0, 0.635, -0.10];
const lean = t => 38 - 5 * p(t);
const armW = 80;                                                       // world arm flexion from hanging (arms ~level, forward)
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, armW + lean(t), 4, 0.4839, 0)),
  finger: t => r4(armDir(s, armW + lean(t), 4)), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const P = build(duration, {
  pelvis: t => r4(BOT.map((x, i) => x + (UP[i] - x) * p(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.15, 0.0], heading: 10, pitch: 0, poleLow: [0.42, 0.55, 1] },
    right: { mode: 'floor', at: [-0.15, 0.0], heading: -10, pitch: 0, poleLow: [-0.42, 0.55, 1] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { pulse: t => 1 - p(t) });
export default {
  id: 'h-squat-pulse', name: '深蹲脉冲', nameEn: 'Squat Pulse',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: P.base, deltas: P.deltas },
  timeline: { duration, tracks: P.tracks },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'pulse', pulseBase: 0.35 },
  camera: { dir: [1, 0.22, 0.75], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.16, k: 1, at: 0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0,
  keyFrames: [0, 0.85],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};
