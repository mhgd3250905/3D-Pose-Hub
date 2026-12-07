// h-reverse-lunge-twist 后撤弓步转体 (Reverse Lunge with Twist) · fitness-b8 (2026-12-04, sandbox draft).
// Built on h-reverse-lunge (armfix r1 descriptors, same foot / pelvis paths), rep lengthened 4 s -> 5 s for the twist.
// Standing tall, palms pressed together in front of the chest. One foot steps straight back and both knees bend until the back
// knee hovers above the mat (front shin about vertical); at the bottom the rib cage turns ~45 deg toward the FRONT-leg side with
// the hands (carried by the chest frame) while the hips stay square; turn back to centre, drive up and step in.
// Rep 1 steps back with the RIGHT foot (turn toward the left / +X), rep 2 with the LEFT (turn toward the right).
// Per 5 s rep: 1.85 s step back while lowering (longer stride 0.84 m so the front knee is ~90 deg), 0.6 s turn, 0.3 s hold,
// 0.45 s turn back, 1.7 s rise while stepping in (mirror of the way down). Standing pelvis 0.9595 (knees straight, within leg reach).
// Head +Y, front faces +Z, body left = +X. No solver. Head rides with the chest (neck neutral).
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
const REP = 5, DUR = 10, FX = 0.10, ZB = 0.84, LIFT = 0.05, TW = 45;
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const U = keys([[0, 0], [0.15, 0], [1.85, 1], [3.3, 1], [5.0, 0]], REP);   // the back foot travels while the knees bend
const Dp = keys([[0, 0], [0.05, 0], [1.9, 1], [3.3, 1], [5.0, 0]], REP);
const Tw = keys([[0, 0], [1.95, 0], [2.55, 1], [2.85, 1], [3.3, 0], [5.0, 0]], REP);
const local = t => ((t % DUR) + DUR) % DUR;
const repOf = t => (local(t) < REP ? 'right' : 'left');
const u = s => t => (repOf(t) === s ? U(local(t) % REP) : 0);
const d = t => Dp(local(t) % REP);
const tw = t => (repOf(t) === 'right' ? 1 : -1) * Tw(local(t) % REP);
const uR = u('right'), uL = u('left');
const pitchOf = (uu, dd) => 46 * sm((uu - 0.55) / 0.45) + 14 * dd;
const toeDz = p => -0.075 * Math.sin(p * Math.PI / 180) + 0.16 * Math.cos(p * Math.PI / 180);
const foot = s => {
  const uu = s === 'right' ? uR : uL;
  const dd = t => (repOf(t) === s ? d(t) : 0);
  const pit = t => pitchOf(uu(t), dd(t));
  const z = t => { const v = uu(t); const zBack = -ZB + toeDz(46) - toeDz(pit(t)); return zBack * sm(v / 0.92); };
  return { mode: 'floor', at: t => r4([sg(s) * FX, z(t)]), heading: sg(s) * 3, pitch: pit, lift: t => +(LIFT * Math.sin(Math.PI * sm(uu(t) / 0.92))).toFixed(4),
    poleLow: [sg(s) * 0.12, 0.5, 1] };
};
const back = t => (repOf(t) === 'right' ? uR(t) : uL(t));
// palms together in front of the lower sternum, elbows out (chest frame, rest coordinates)
const hand = s => ({ mode: 'free', frame: 'chest', palmAt: [sg(s) * 0.0345, 1.17, 0.25], finger: [0, 0.85, 0.53], normal: [-sg(s), 0, 0],
  poleLow: [sg(s) * 0.65, 0.7, 0.2] });
const P = build(DUR, {
  pelvis: t => r4([0, 0.9595 - 0.06 * back(t) - 0.012 * Math.sin(Math.PI * back(t)) - 0.358 * d(t), 0.01 - 0.34 * back(t) - 0.05 * d(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 2 + 7 * back(t) + 2 * d(t)]] },
  chest: { waist: [[[1, 0, 0], t => -4 * d(t)], [[0, 1, 0], t => TW * tw(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: d, uR, uL, twist: t => Math.abs(tw(t)) });
const spec = {
  id: 'h-reverse-lunge-twist', name: '后撤弓步转体', nameEn: 'Reverse Lunge with Twist',
  modelProfile: 'training-human-v2plus-hands-native', fps: 30, alignClavicles: false,
  runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' }, nativeHands: { twistShare: 1 },
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'obliques'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [1, 0.2, 0.35], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow', 'shoulderCenter', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1, drift: 0, at: 2.7, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 800, cx: 540, cy: 500 },
  stillAt: 0.1,
  props: [{ type: 'mat', at: [0, 0, -0.25], size: [1.83, 0.61, 0.006], yaw: 90 }],
  keyFrames: [0.2, 1.9, 2.7, 7.7],
  qa: {
    pins: [{ c: 'footL', when: 'params.uL<0.001' }, { c: 'footR', when: 'params.uR<0.001' }],
    allowContact: ['handR|handL', 'handR|torso', 'forearmR|torso', 'handL|torso', 'forearmL|torso', 'thighL|shinL', 'thighR|shinR'],
  },
  reviewed: false, releaseEligible: false,
};
export default spec;
