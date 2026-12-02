// vid-c-stretch-yawn 站立伸懒腰 (video clip library r2, 2026-12-01; tools/vid-library-r2). Not a training action: a 6 s seamless
// reaction / transition loop ("坐久了起来伸个懒腰") for explainer videos.
// Standing tall, feet hip-width (same stance as o-stand-sidebend, legs solved straight), arms hanging relaxed. 0.6-2.4 s both arms
// sweep forward-up to overhead (flexion 2 -> 168 deg, slightly wide), the chest lifts (waist extension 7 deg), the chin lifts
// (head -14 deg), shoulders rise 2 cm, fingers spread; 2.4-3.6 s hold with a small extra reach; 3.6-5.3 s arms come down the same
// way, fingers relax; 5.3-6 s still. Every key wraps to its start value -> frame 180 == frame 0.
// Frame: head +Y, front +Z, body left +X. Hands in the chest frame (rest coordinates), like h-chair-sit-to-stand.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 6;
const up = keys([[0, 0], [0.6, 0], [2.4, 1], [3.6, 1], [5.3, 0]], DUR);          // 0 arms down -> 1 overhead
const reach = keys([[0, 0], [2.4, 0], [3.0, 1], [3.6, 0]], DUR);                  // small extra reach at the top
const phi = t => 2 + 166 * up(t), abd = t => 6 + 14 * Math.sin(Math.PI * up(t)) + 8 * up(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), abd(t), 0.476 + 0.006 * reach(t))),
  finger: t => r4(armDir(s, phi(t), abd(t))), normal: t => r4([-sg(s), 0.04 * (1 - up(t)), 0]),
  pole: t => r4([sg(s) * 0.6, 1.1 + 0.6 * up(t), -0.4 + 0.3 * up(t)]) });
const P = build(DUR, {
  pelvis: [0, 0.90, 0.0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], t => +(-7 * up(t) - 2 * reach(t)).toFixed(3)]] },
  shoulders: { shift: t => r4([0, 0.02 * up(t) + 0.006 * reach(t), 0]) },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.11, 0.0], heading: 5, pitch: 0 },
    right: { mode: 'floor', at: [-0.11, 0.0], heading: -5, pitch: 0 },
  },
  constraints: [
    { type: 'reach', limb: 'leftLeg', angle: 179, weight: 1 },
    { type: 'reach', limb: 'rightLeg', angle: 179, weight: 1 },
  ],
  solve: { vars: ['py'], reg: { py: 0.2 } },
}, { up });
export default {
  id: 'vid-c-stretch-yawn', name: '站立伸懒腰', nameEn: 'Standing Big Stretch (Yawn)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(-14 * up(t) - 3 * reach(t)).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, t => mix({ relax: 1 - up(t), spread: up(t) })), right: perFrame(DUR, t => mix({ relax: 1 - up(t), spread: up(t) })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftWrist', 'rightWrist'], pad: 0.12, k: 1, drift: 0, at: 2.8 },
  frame: { mode: 'fit', width: 480, height: 860, cx: 512, cy: 512 },
  stillAt: 2.8,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1.5, 2.8, 4.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'knee.left', min: 160 }, { j: 'knee.right', min: 160 }],
    allowContact: ['thighL|thighR', 'upperArmL|torso', 'upperArmR|torso'] },
  vid: { library: 'vid-library-r2', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
