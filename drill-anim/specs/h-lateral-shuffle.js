// h-lateral-shuffle 侧向滑步 (Lateral Shuffle, in place back and forth) · fitness-r14 batch 7 (2026-12-06, sandbox draft, Hark).
// Athletic half-squat stance (feet wider than the hips, knees bent, hips back, flat back leaning forward, hands in front of the
// chest). Two quick shuffles to the body's RIGHT (-X), then two back to the LEFT (+X), ending where it started: in each shuffle
// the lead foot reaches out a step and the trailing foot pushes and follows, so the feet never cross and never come together
// (closest ankle spacing = the base stance). Two shuffles right + two left = 1 rep (3.0 s, 0.75 s per shuffle); 6 s = 2 reps. Pelvis follows the
// centre of the feet with a small dip at each push. Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { armDir, armWrist, sg } from './_home-armfix-r1.mjs';

const DUR = 6, REP = 3.0, SLIDE = REP / 4;
export const CAL = { HALF: 0.19, STEP: 0.22, LIFT: 0.03, PY: 0.85, PZ: -0.085, HINGE: 30, DIP: 0.012, LEAD: 0.45 };
const ez = u => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
// slide k (0..3 in each rep): direction -1 (to the right) for k = 0, 1 and +1 (to the left) for k = 2, 3; lead foot moves in the
// first LEAD of the slide, trail foot in the rest
const slides = [];
for (let r = 0; r < DUR / REP; r++) for (let k = 0; k < 4; k++) slides.push({ t0: r * REP + k * SLIDE, dir: k < 2 ? -1 : 1 });
function footAt(side, t) {
  let x = sg(side) * CAL.HALF, lift = 0;
  for (const s of slides) {
    const lead = (s.dir < 0) === (side === 'right');
    const a = s.t0 + (lead ? 0 : CAL.LEAD * SLIDE), b = s.t0 + (lead ? CAL.LEAD * SLIDE : SLIDE);
    const u = (t - a) / (b - a);
    x += s.dir * CAL.STEP * ez((u - 0.1) / 0.8);   // the foot clears the floor before it travels and sets down after
    if (u > 0 && u < 1) lift += (lead ? CAL.LIFT : CAL.LIFT * 0.6) * Math.sin(Math.PI * u);
  }
  return [x, lift];
}
const pelvisX = t => (footAt('left', t)[0] + footAt('right', t)[0]) / 2;
const dip = t => { let d = 0; for (const s of slides) { const u = (t - s.t0) / SLIDE; if (u > 0 && u < 1) d += Math.sin(Math.PI * u) ** 2; } return d; };
const foot = side => ({
  mode: 'floor', at: t => [footAt(side, t)[0], 0.0], lift: t => footAt(side, t)[1], pitch: 0, heading: sg(side) * 6,
  pole: t => [footAt(side, t)[0] + sg(side) * 0.06, 0.6, 0.95],
});
const hand = side => ({ mode: 'free', frame: 'chest', wrist: armWrist(side, 88, -2, 0.34), finger: armDir(side, 100, -18),
  normal: [-sg(side), 0, 0], poleUp: [sg(side) * 0.45, 0.95, -0.1] });
const motion = build(DUR, {
  pelvis: t => [pelvisX(t), CAL.PY - CAL.DIP * dip(t), CAL.PZ],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HINGE]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort: t => Math.min(1, dip(t)) });
export default {
  id: 'h-lateral-shuffle', name: '侧向滑步', nameEn: 'Lateral Shuffle',
  modelProfile: 'training-human-v2plus', alignClavicles: false, fps: 30, size: 1080,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration: DUR, tracks: motion.tracks },
  props: [], highlight: { groups: ['quadriceps', 'glute-max', 'hip-abductors'], side: 'both', pulseTrack: 'effort' },
  camera: { dir: [0.2, 0.18, 1], fit: ['head', 'leftShoulder', 'rightShoulder', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, drift: 0, at: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 512 }, keyFrames: [0, 0.3, 0.75, 1.1, 1.5, 1.85, 2.25, 2.6], stillAt: 0,
  qa: { pins: [], straight: [], allowContact: [] },
};
