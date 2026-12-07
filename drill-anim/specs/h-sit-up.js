// h-sit-up 仰卧起坐（屈膝） (Bent-Knee Sit-Up) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Supine on the mat (frame of h-crunch: head -X, face +Y, body left -Z), knees bent, feet flat hip-width, arms crossed on the chest
// (h-good-morning chest hands: each palm on the front of the opposite shoulder). The rib cage curls first (crunch phase), then the
// hips flex and the whole trunk rises to vertical; at the top the back is tall. Lowering reverses: hips extend under control, the
// curled trunk rolls back down to the mat. Different from h-crunch: the trunk comes all the way up to sitting.
// Loop 8 s, two reps: 0.4 rest / 1.5 up / 0.4 top / 1.9 down / -> 4 s per rep.
import { build, keys, r4 } from '../lib/home-anim.mjs';
const DUR = 8;
const rep = s => [[s, 0], [s + 0.4, 0], [s + 1.9, 1], [s + 2.3, 1], [s + 4.0, 0]];
const p = keys([...rep(0), ...rep(4)], DUR);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const cu = t => sm(p(t) / 0.35), hu = t => sm((p(t) - 0.12) / 0.88);
const curl = t => -(2 + 26 * cu(t) - 16 * hu(t));      // rib cage curl: 28 deg early, 12 deg left at the top
const HIP = 68, PX = 0.0, PY = 0.12, DX = 0, DY = -0.009;
const hipRot = t => -(4 + HIP * hu(t));
const chestHand = (at, fin, pole) => ({ mode: 'free', frame: 'chest', palmAt: at, finger: fin, normal: [0, -0.25, -1], poleUp: pole });
const P = build(DUR, {
  pelvis: t => r4([PX + DX * hu(t), PY + DY * hu(t) + 0.035 * cu(t) * (1 - hu(t)) ** 2 + 0.020 * (4 * hu(t) * (1 - hu(t))) ** 2, 0]),
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], hipRot]] },
  chest: { waist: [[[0, 0, 1], curl]] },
  hands: { right: chestHand([0.106, 1.362, 0.150], [0.55, 0.45, -0.5], [-0.12, 1.10, 0.22]), left: chestHand([-0.074, 1.340, 0.164], [-0.55, 0.45, -0.5], [0.10, 1.10, 0.24]) },
  feet: {
    left: { mode: 'floor', at: [0.60, -0.105], heading: 90, pitch: 0, pole: [0.45, 1.0, -0.13] },
    right: { mode: 'floor', at: [0.60, 0.105], heading: 90, pitch: 0, pole: [0.45, 1.0, 0.13] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { up: p });

export default {
  id: 'h-sit-up', name: '仰卧起坐（屈膝）', nameEn: 'Bent-Knee Sit-Up',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.13, k: 1, drift: 0, at: 2.1, fitTimeline: true },
  frame: { mode: 'fit', width: 860, height: 820, cx: 512, cy: 530 },
  stillAt: 2.1,
  keyFrames: [0.2, 1.1, 2.1, 3.2],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [],
    allowContact: ['thighL|thighR', 'handR|torso', 'forearmR|torso', 'handL|torso', 'forearmL|torso', 'forearmL|forearmR', 'handL|forearmR', 'handR|forearmL'] },
};
