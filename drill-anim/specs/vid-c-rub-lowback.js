// vid-c-rub-lowback 站着揉后腰 (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action: an 8 s seamless
// reaction loop for 久坐 / 腰酸 explainer videos ("腰好酸"). Standing (stance of vid-a-desk-standup-backache's standing phase moved to
// the origin: pelvis 0.945, feet hip-width), both hands travel round the hips onto the lower back (the r2 standup spec's lumbar palm
// point, palm facing forward onto the back, fingers down and in), rub two small circles (2.2 cm) while leaning back a little and lifting
// the chin, then come back down.
//   0-0.8 idle (arms hanging) | 0.8-2.0 hands to the lower back (path bulges 9 cm out to the side, round the hip) | 2.2-5.8 two circles,
//   lean back (pelvis -5, waist -6, chin up 6) | 6.0-7.2 hands back down | 7.2-8 idle. Every key wraps -> frame 240 == frame 0.
// Frame: head +Y, front +Z, body left +X. Hands are world palm targets (palmAt) like vid-a-desk-standup-backache.
import { build, keys, armWrist, armDir, sg, r4, lerp, add, norm } from '../lib/home-anim.mjs';
import { restPtW, restToWorld } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 8, TAU = 2 * Math.PI;
const inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;
const back = keys([[0, 0], [0.8, 0], [2.0, 1], [6.0, 1], [7.2, 0]], DUR);       // 0 hanging -> 1 palms on the lower back
const amp = keys([[0, 0], [2.2, 0], [2.6, 1], [5.4, 1], [5.8, 0]], DUR);        // rubbing amplitude
const lean = keys([[0, 0], [2.0, 0], [2.6, -5], [5.4, -5], [6.0, 0]], DUR);
const waist = keys([[0, 0], [2.0, 0], [2.6, -6], [5.4, -6], [6.0, 0]], DUR);
const PEL = t => [0, 0.945 + 0.002 * inhale(t), 0.01];
const HIPS = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const th = t => TAU * (t - 2.2) / 1.8;                                           // two circles over 2.2-5.8 s
const hangAt = (s, t) => { const phi = 2, abd = 6 + 1.5 * inhale(t), d = armDir(s, phi, abd), w = armWrist(s, phi, abd, 0.481);
  return { palm: add(w, d.map(x => x * 0.075)), finger: d, normal: [-sg(s), 0.04, 0], pole: add(PEL(t), [sg(s) * 0.5, 0.25, -0.35]) }; };
const onBack = (s, t) => { const h = HIPS(t), P = PEL(t), a = 0.022 * amp(t);
  return { palm: restPtW(h, P, [sg(s) * (0.09 + a * Math.sin(th(t))), 1.0 + a * Math.cos(th(t)), -0.135]), finger: norm(restToWorld(h, [-sg(s) * 0.35, -1, -0.1])),
    normal: norm(restToWorld(h, [0, 0, 1])), pole: restPtW(h, P, [sg(s) * 0.5, 1.08, -0.3]) }; };
const handAt = (s, t) => { const b = back(t), A = hangAt(s, t), B = onBack(s, t), bulge = Math.sin(Math.PI * b);
  return { palm: add(lerp(A.palm, B.palm, b), [sg(s) * 0.09 * bulge, 0.03 * bulge, -0.03 * bulge]), finger: norm(lerp(A.finger, B.finger, b)),
    normal: norm(lerp(A.normal, B.normal, b)), pole: lerp(A.pole, B.pole, b) }; };
const hand = s => ({ mode: 'free', frame: 'world', palmAt: t => r4(handAt(s, t).palm), finger: t => r4(handAt(s, t).finger),
  normal: t => r4(handAt(s, t).normal), pole: t => r4(handAt(s, t).pole) });
const P = build(DUR, {
  pelvis: t => r4(PEL(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], waist]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.11, 0.01], heading: 6, pitch: 0, pole: [0.2, 0.5, 1.1] },
    right: { mode: 'floor', at: [-0.11, 0.01], heading: -6, pitch: 0, pole: [-0.2, 0.5, 1.1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { back });
export default {
  id: 'vid-c-rub-lowback', name: '站着揉后腰', nameEn: 'Rubbing the Lower Back',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(waist(t) - 0.8 * inhale(t)).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, t => mix({ relax: 1 - 0.6 * back(t), open: 0.6 * back(t) })), right: perFrame(DUR, t => mix({ relax: 1 - 0.6 * back(t), open: 0.6 * back(t) })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'back', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 600, height: 860, cx: 512, cy: 512 },
  stillAt: 4,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0, 1.4, 3.0, 4.4, 6.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso', 'thighL|thighR'] },
  vid: { library: 'vid-library-r4', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
