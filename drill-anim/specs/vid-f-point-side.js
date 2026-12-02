// vid-f-point-side 侧举手掌指向讲解 (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action: a 6 s seamless
// transition loop for explainer videos ("看这边" - the host presents something beside them). Standing (same stance, breath and
// weight shift as vid-f-idle-stand, but 6 s period), the LEFT arm sweeps out to the side and a little forward with the palm turning up
// (open-hand present gesture: V5 has no index-point hand shape, so the open palm presents; see tools/vid-library-r2/PLAN.md), holds 2.4 s
// while the head turns toward it, then comes back down; the right arm hangs relaxed.
//   0-0.7 idle | 0.7-1.6 left arm up (flexion 2 -> 32 deg, abduction 6 -> 58 deg), palm turns up, head turns left 22 deg | 1.6-4.0 hold |
//   4.0-4.9 back down | 4.9-6 idle. Every key wraps to its start value -> frame 180 == frame 0.
// Frame: head +Y, front +Z, body left +X. Hands are world palm targets (palmAt) like vid-a-desk-standup-backache.
import { build, keys, armWrist, armDir, sg, r4, lerp, add, norm } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 6, PELY = 0.952, FX = 0.10, TAU = 2 * Math.PI;
const sway = t => Math.sin(TAU * t / DUR), inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;
const up = keys([[0, 0], [0.7, 0], [1.6, 1], [4.0, 1], [4.9, 0]], DUR);
const PEL = t => [0.010 * sway(t), PELY + 0.003 * inhale(t), 0.012];
const arm = (s, t) => { const u = s === 'left' ? up(t) : 0;
  const phi = 2 + 1.0 * sg(s) * sway(t) + 30 * u, abd = 6 + 1.5 * inhale(t) + 52 * u, AR = 0.481 - 0.03 * u;
  const d = armDir(s, phi, abd), w = armWrist(s, phi, abd, AR);
  const nHang = [-sg(s), 0.04, 0], nUp = norm([sg(s) * 0.15, 1, 0.35]);
  return { palm: r4(add(w, d.map(x => x * 0.075))), finger: r4(d), normal: r4(norm(lerp(nHang, nUp, u))),
    pole: r4(add(PEL(t), [sg(s) * (0.5 - 0.1 * u), 0.25 - 0.45 * u, -0.35 + 0.05 * u])) }; };
const hand = s => ({ mode: 'free', frame: 'world', palmAt: t => arm(s, t).palm, finger: t => arm(s, t).finger, normal: t => arm(s, t).normal,
  pole: t => arm(s, t).pole });
const P = build(DUR, {
  pelvis: t => r4(PEL(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2], [[0, 0, 1], t => +(1.2 * sway(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +(-1.2 * inhale(t) - 2 * up(t)).toFixed(3)]] },
  shoulders: { left: t => r4([0, 0.006 * inhale(t) + 0.008 * up(t), 0]), right: t => r4([0, 0.006 * inhale(t), 0]) },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.005], heading: 6, pole: [0.25, 0.6, 1] },
    right: { mode: 'floor', at: [-FX, 0.005], heading: -6, pole: [-0.25, 0.6, 1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { up });
export default {
  id: 'vid-f-point-side', name: '侧举手掌指向讲解', nameEn: 'Present to the Side (Open Palm)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(1.2 * inhale(t) - 0.6 - 2 * up(t)).toFixed(2), +(-1 * sway(t)).toFixed(2), +(22 * up(t)).toFixed(2)]),
    hands: { left: perFrame(DUR, t => mix({ relax: 1 - 0.8 * up(t) })), right: perFrame(DUR, () => mix({ relax: 1 })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 2.8 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 2.8,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1.2, 2.8, 4.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'knee.left', min: 160 }, { j: 'knee.right', min: 160 }],
    allowContact: ['thighL|thighR', 'upperArmL|torso', 'upperArmR|torso'] },
  vid: { library: 'vid-library-r4', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
