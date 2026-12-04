// h-curtsy-lunge 屈膝礼交叉弓步 (curtsy lunge, bodyweight, alternating) · fitness-b2 (Hark, 2026-12-04, branch qua/fitness-b2-hark).
// Standing tall, hands on the hips. One foot steps diagonally back and across behind the standing leg (like a curtsy) and lands on
// the ball of the foot; both knees bend until the back knee hovers above the floor behind the front heel, the front foot stays flat
// with the front knee over its toes, chest tall; push through the front foot to rise and step the back foot home.
// Tempo 2-0-1: step back + lower 2 s, rise + step in 1 s, 0.5 s standing. Rep 1 steps back with the RIGHT foot, rep 2 with the LEFT.
// Built on the h-reverse-lunge-r5 closed form (files unchanged): no solver; the pelvis and both feet (floor mode, the stepping foot
// with lift / pitch so its toe stays put while the heel rises) are functions of time. The stepping foot first moves back, then across
// (lateral move lags the backward move) so it passes behind the standing heel. The hips turn a little toward the back leg (as people
// do in a curtsy); the chest follows the hips (a counter-turn pinched the elbow of the hand on the hip).
// Hands on the hips: touch clearance 8 mm on the hub body leaves the palm on the (wider) V5 skin instead of 6-8 mm inside it.
// Standing pelvis 7 mm higher than h-reverse-lunge-r5 so the knees are nearly straight at the top.
// Head +Y, front +Z, body left = +X.
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
const DUR = 7, REP = 3.5, FX = 0.10, ZB = 0.58, XC = 0.0, LIFT = 0.05, YAW = 10, DROP = 0.40;
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// per rep (0..3.5): step u (foot travel), depth d
const U = keys([[0, 0], [0.15, 0], [1.05, 1], [2.55, 1], [3.3, 0]], REP);
const Dp = keys([[0, 0], [0.5, 0], [2.15, 1], [2.25, 1], [3.15, 0]], REP);
const local = t => ((t % DUR) + DUR) % DUR;
const repOf = t => (local(t) < REP ? 'right' : 'left');
const u = s => t => (repOf(t) === s ? U(local(t) % REP) : 0);
const d = t => Dp(local(t) % REP);
const uR = u('right'), uL = u('left');
const back = t => (repOf(t) === 'right' ? uR(t) : uL(t));
const side = t => (repOf(t) === 'right' ? -1 : 1);   // -1: right foot back (pelvis shifts to +X, the left leg works)
const pitchOf = (uu, dd) => 46 * sm((uu - 0.55) / 0.45) + 14 * dd;
const toeDz = p => -0.075 * Math.sin(p * Math.PI / 180) + 0.16 * Math.cos(p * Math.PI / 180);
const foot = s => {
  const uu = s === 'right' ? uR : uL;
  const dd = t => (repOf(t) === s ? d(t) : 0);
  const pit = t => pitchOf(uu(t), dd(t));
  const z = t => { const zBack = -ZB + toeDz(46) - toeDz(pit(t)); return zBack * sm(uu(t) / 0.92); };
  // across: the stepping foot ends XC past the standing foot's line (x = -sg * (FX + XC) ... i.e. on the other side)
  const x = t => { const v = sm((uu(t) - 0.25) / 0.67); return sg(s) * FX - sg(s) * (2 * FX + XC) * v; };
  return { mode: 'floor', at: t => r4([x(t), z(t)]), heading: t => sg(s) * (3 - 13 * sm(uu(t) / 0.92)), pitch: pit,
    lift: t => +(LIFT * Math.sin(Math.PI * sm(uu(t) / 0.92))).toFixed(4),
    // knee poles in world: the standing (front) leg's knee aims 2 m out along its foot heading (knee over the 2nd toe);
    // while this foot steps back its knee aims forward and down (the back knee bends toward the floor in front of the foot).
    pole: t => { const v = sm(uu(t) / 0.92), h = (sg(s) * 3) * Math.PI / 180;
      const front = [sg(s) * FX + 2 * Math.sin(h), 0.5, 2 * Math.cos(h)], backP = [x(t), 0.0, 2];
      return r4(front.map((a, i) => a + (backP[i] - a) * v)); } };
};
const hipHand = s => ({ mode: 'free', frame: 'hips', palmAt: [sg(s) * 0.165, 1.108970171859, 0.033045798312], finger: [-sg(s) * 0.05, -0.35, 0.94], normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.6, 1.1, -0.35], touch: { clear: 0.008, from: 0.0, solve: 'bisect', iters: 16 } });
const P = build(DUR, {
  pelvis: t => r4([-side(t) * 0.045 * back(t), 0.954970171859 - 0.05 * back(t) - 0.012 * Math.sin(Math.PI * back(t)) - DROP * d(t), 0.01 - 0.17 * back(t) - 0.03 * d(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], t => side(t) * YAW * back(t)], [[1, 0, 0], t => 2 + 8 * back(t) + 3 * d(t)]] },
  chest: { waist: [[[0, 1, 0], t => -side(t) * 0 * YAW * back(t)], [[1, 0, 0], 0]] },
  hands: { left: hipHand('left'), right: hipHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: d, uR, uL });
export default {
  id: 'h-curtsy-lunge', name: '屈膝礼交叉弓步', nameEn: 'Curtsy Lunge',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'quadriceps', 'adductors'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.5, 0.2, 0.87], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 880, cx: 512, cy: 520 },
  stillAt: 2.2,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'],
    blobs: [{ j: 'leftAnkle', rx: 46, ry: 11, a: 0.6 }, { j: 'rightAnkle', rx: 46, ry: 11, a: 0.6 }], bands: [] },
  props: [],
  keyFrames: [0.1, 1.2, 2.2, 2.8],
  qa: {
    pins: [{ c: 'footL', when: 'params.uL<0.001' }, { c: 'footR', when: 'params.uR<0.001' }],
    touch: [{ side: 'right', when: 'always' }, { side: 'left', when: 'always' }],
    allowContact: ['handR|torso', 'forearmR|torso', 'handL|torso', 'forearmL|torso', 'thighL|shinL', 'thighR|shinR'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
