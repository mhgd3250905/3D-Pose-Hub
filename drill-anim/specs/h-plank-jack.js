// h-plank-jack 平板开合跳 (Plank Jack) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Straight-arm high plank (frame and hands of h-plank-side-step: head -X, face down, palms fixed under the shoulders, arms 174 deg).
// Both feet hop out together to about shoulder-and-a-half width and hop back in, toes landing on the same line; legs stay straight,
// the hops are small (3 cm) and the pelvis holds its height and stays square to the floor (solver regularised on px/py).
// Low-impact pace. Loop 4 s, four jacks: 0.1 in / 0.35 hop out / 0.15 out / 0.35 hop in / 0.05 in.
import { build, keys } from '../lib/home-anim.mjs';
const DUR = 4;
// r14fix: same phases shifted 0.05 s earlier (0.1 in / 0.35 out / 0.15 out / 0.35 in / 0.05 in), so the last frame of the loop is in the
// feet-in hold like frame 0 (was mid-landing, 14 mm off the floor: loop seam).
const jack = s => [[s, 0], [s + 0.1, 0], [s + 0.45, 1], [s + 0.6, 1], [s + 0.95, 0], [s + 1.0, 0]];
const w = keys([...jack(0), ...jack(1), ...jack(2), ...jack(3)], DUR);
const loc = t => ((t % 1) + 1) % 1;
const hop = t => { const x = loc(t); const a = x >= 0.1 && x < 0.45 ? (x - 0.1) / 0.35 : x >= 0.6 && x < 0.95 ? (x - 0.6) / 0.35 : -1; return a < 0 ? 0 : 0.03 * Math.sin(Math.PI * a) ** 0.6; };
const H = z => ({ mode: 'floor', at: [0, z], clear: 0.0063, finger: [-1, 0], poleUp: [0, 0.9, 0.05] });
const F = s => ({ mode: 'floor', at: t => [1.21 - 0.02 * w(t), s * (0.09 + 0.17 * w(t))], heading: t => -90 + s * 6 * w(t), pitch: 42, lift: hop, floor: 0, pole: [-0.3, 0.05, s * 0.1] });
const P = build(DUR, {
  pelvis: t => [0.42, 0.40, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -17]] },
  hands: { left: H(0.22), right: H(-0.22) },
  feet: { left: F(1), right: F(-1) },
  constraints: [{ type: 'reach', limb: 'rightArm', angle: 174 }, { type: 'reach', limb: 'leftArm', angle: 174 },
    { type: 'reach', limb: 'rightLeg', angle: 175 }, { type: 'reach', limb: 'leftLeg', angle: 175 }],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { jack: w });
export default {
  id: 'h-plank-jack', name: '平板开合跳', nameEn: 'Plank Jack',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'hip-abductors', 'deltoids'], side: 'both', pulseTrack: 'jack', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.65, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.15, k: 0.9, drift: 0, at: 0.6, fitTimeline: true },
  frame: { mode: 'fit', width: 840, height: 800, cx: 512, cy: 520 },
  stillAt: 0.6,
  keyFrames: [0.05, 0.33, 0.58, 0.83],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }], allowContact: [] },
};
