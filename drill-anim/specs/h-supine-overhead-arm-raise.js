// h-supine-overhead-arm-raise 仰卧直臂上举过头 (Supine Straight-Arm Overhead Raise) · fitness-b16 (2026-12-04, sandbox draft, Hark).
// Supine set-up = b16 h-supine-bent-knee-fallout (cross-knee-press base, files unchanged): lying on the mat, knees bent, feet flat,
// pelvis and ribs still. Both straight arms start resting on the mat beside the hips (palms down), turn the palms in as they rise through vertical and
// continue overhead until the hands hover just above the mat behind the head; hold; return the same way. Palms face each other
// the whole time, elbows straight, head neutral on the mat. Body along X (head -X), belly up. Loop 7 s: 0.5 rest, 2.2 up,
// 1.0 hold overhead, 2.2 down, 1.1 rest.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 7, PHI0 = -8, PHI1 = 178, PSI = 8;
const u = keys([[0, 0], [0.5, 0], [2.7, 1], [3.7, 1], [5.9, 0]], DUR);
const phi = t => PHI0 + (PHI1 - PHI0) * u(t);
// palm: down on the mat at rest, turning to face in (thumbs up) during the first part of the raise
const nz = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const palmN = (s, t) => { const d = armDir(s, phi(t), PSI), k = Math.min(1, u(t) / 0.3), w = k * k * (3 - 2 * k);
  const n = [-sg(s) * w, 0, -(1 - w)].map((x, i) => x), dt = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
  return nz(n.map((x, i) => x - dt * d[i])); };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), PSI, 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), PSI)), normal: t => r4(palmN(s, t)), poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const foot = s => ({ mode: 'floor', at: [0.50, (s === 'left' ? -1 : 1) * 0.11], floor: 0.006, heading: 90, pitch: 0,
  poleLow: [(s === 'left' ? 1 : -1) * 0.1, 1.02, 0.73] });
const P = build(DUR, {
  pelvis: [0, 0.121, 0], hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], 2.0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { raise: u });
export default {
  id: 'h-supine-overhead-arm-raise', name: '仰卧直臂上举过头', nameEn: 'Supine Straight-Arm Overhead Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks }, pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'lats', 'serratus'], side: 'both', pulseTrack: 'raise', pulseBase: 0.25 },
  camera: { dir: [0.3, 0.5, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.12, k: 1, drift: 0, at: 3.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 525 },
  props: [{ type: 'mat', at: [-0.1, 0, 0], size: [2.0, 0.78, 0.006] }],
  keyFrames: [0.25, 1.6, 3.2, 4.8], stillAt: 3.2,
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
};
