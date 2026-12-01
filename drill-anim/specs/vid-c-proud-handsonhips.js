// vid-c-proud-handsonhips 得意叉腰 (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action: a 6 s seamless
// reaction loop ("搞定！" - pleased with oneself; no facial expression, the posture tells it). Standing a little wider than idle, both
// hands come up onto the hips (akimbo: palm on the side of the waist above the hip bone, fingers forward-down, elbows out), the chest
// lifts and opens, the chin comes up, two small nods, then the hands come back down.
//   0-0.6 idle | 0.6-1.5 hands onto the hips (path bulges 6 cm out) | 1.5-4.4 hold: chest up (waist -6), shoulders back, chin up 8,
//   nods at 2.4 / 3.3 s | 4.4-5.3 hands down | 5.3-6 idle. Every key wraps -> frame 180 == frame 0.
// Frame: head +Y, front +Z, body left +X. Hands are world palm targets (palmAt).
import { build, keys, armWrist, armDir, sg, r4, lerp, add, norm } from '../lib/home-anim.mjs';
import { restPtW, restToWorld } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 6, TAU = 2 * Math.PI;
const inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;
const on = keys([[0, 0], [0.6, 0], [1.5, 1], [4.4, 1], [5.3, 0]], DUR);
const proud = keys([[0, 0], [1.0, 0], [1.8, 1], [4.2, 1], [5.0, 0]], DUR);
const nod = keys([[0, 0], [2.1, 0], [2.4, 7], [2.75, 0], [3.0, 0], [3.3, 6], [3.65, 0]], DUR);
const PEL = t => [0, 0.948 + 0.002 * inhale(t), 0.01];
const HIPS = () => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] });
const hangAt = (s, t) => { const phi = 2, abd = 7 + 1.5 * inhale(t), d = armDir(s, phi, abd), w = armWrist(s, phi, abd, 0.481);
  return { palm: add(w, d.map(x => x * 0.075)), finger: d, normal: [-sg(s), 0.04, 0], pole: add(PEL(t), [sg(s) * 0.5, 0.25, -0.35]) }; };
const onHip = (s, t) => { const h = HIPS(), P = PEL(t);
  return { palm: restPtW(h, P, [sg(s) * 0.17, 0.985, 0.015]), finger: norm(restToWorld(h, [-sg(s) * 0.1, -0.55, 1])),
    normal: norm(restToWorld(h, [-sg(s), 0.05, 0])), pole: restPtW(h, P, [sg(s) * 0.75, 1.15, -0.2]) }; };
const handAt = (s, t) => { const b = on(t), A = hangAt(s, t), B = onHip(s, t), bulge = Math.sin(Math.PI * b);
  return { palm: add(lerp(A.palm, B.palm, b), [sg(s) * 0.06 * bulge, 0.02 * bulge, 0]), finger: norm(lerp(A.finger, B.finger, b)),
    normal: norm(lerp(A.normal, B.normal, b)), pole: lerp(A.pole, B.pole, b) }; };
const hand = s => ({ mode: 'free', frame: 'world', palmAt: t => r4(handAt(s, t).palm), finger: t => r4(handAt(s, t).finger),
  normal: t => r4(handAt(s, t).normal), pole: t => r4(handAt(s, t).pole) });
const P = build(DUR, {
  pelvis: t => r4(PEL(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] },
  chest: { waist: [[[1, 0, 0], t => +(-1.2 * inhale(t) - 6 * proud(t)).toFixed(3)]] },
  shoulders: { shift: t => r4([0, 0.005 * inhale(t) + 0.006 * proud(t), -0.012 * proud(t)]) },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.13, 0.01], heading: 8, pitch: 0, pole: [0.25, 0.6, 1] },
    right: { mode: 'floor', at: [-0.13, 0.01], heading: -8, pitch: 0, pole: [-0.25, 0.6, 1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { on });
export default {
  id: 'vid-c-proud-handsonhips', name: '得意叉腰', nameEn: 'Proud Hands-on-Hips',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(-8 * proud(t) + nod(t) + 0.8 * inhale(t) - 0.4).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, t => mix({ relax: 1 - 0.7 * on(t), rest: 0.7 * on(t) })), right: perFrame(DUR, t => mix({ relax: 1 - 0.7 * on(t), rest: 0.7 * on(t) })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'on', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 3 },
  frame: { mode: 'fit', width: 640, height: 860, cx: 512, cy: 512 },
  stillAt: 3,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1.2, 3.0, 4.8],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso', 'thighL|thighR'] },
  vid: { library: 'vid-library-r4', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
