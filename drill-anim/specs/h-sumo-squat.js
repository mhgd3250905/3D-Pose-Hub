// h-sumo-squat 宽距相扑深蹲 (bodyweight sumo squat, dynamic) · fitness-b2 (Hark, 2026-12-04, branch qua/fitness-b2-hark).
// The dynamic counterpart of h-sumo-pry (deep hold with the elbows prying the knees): here every rep goes from standing tall to
// thighs about horizontal and straight back up, tempo 2-0-1 (2 s down, no pause at the bottom, 1 s up) plus 0.5 s standing.
// Feet about twice hip width, toes turned out ~38 deg, heels flat throughout; knees track out over the toes; chest tall with a
// slight forward hinge; palms pressed together in front of the chest (no pry).
// Geometry reused from h-sumo-pry-lfx2 (files unchanged): the knee pole is a fixed world point 2 m out along the foot heading
// + 22 deg, thigh / shin roll toward the bend, prayer hands in the chest frame with the h-sumo-pry-lfx4 forward palm offset folded
// in (the palms otherwise sit inside the chest on V5). Stance narrowed 0.36 -> 0.34 m so the legs can straighten at the top.
// Facing +Z, head +Y, body left = +X. No solver.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 7, REP = 3.5;
// per rep: stand 0-0.25, down 0.25-2.25 (2 s), up 2.25-3.25 (1 s), stand to 3.5
const p1 = keys([[0, 0], [0.25, 0], [2.25, 1], [3.25, 0]], REP);
const p = t => p1(((t % REP) + REP) % REP);
const FX = 0.34, TOE = 38;
const TOP = [0, 0.915, 0.012], BOT = [0, 0.50, -0.035];
const lean = t => 4 + 24 * p(t);
// prayer hands (chest frame): lfx2 PX/FG, PY/PZ + lfx4 forward offset (0.043 at the top -> 0.021 at the bottom)
const PX = 0.005, FG = [0, 0.8, 0.6];
const hand = s => ({ mode: 'free', frame: 'chest', palmAt: t => r4([sg(s) * PX, 1.301 - 0.022 * p(t), 0.223 - 0.002 * p(t)]),
  finger: FG, normal: [-sg(s), 0, 0], poleLow: t => r4([sg(s) * 0.6, 0.75 - 0.2 * p(t), 0.25]) });
const D = 2, PO = 22, TT0 = 40, TT1 = 20, KT0 = 20, KT1 = 5;
const kneeW = s => () => { const h = (TOE + PO) * Math.PI / 180; return r4([sg(s) * (FX + D * Math.sin(h)), 0.5, D * Math.cos(h)]); };
const thighTw = s => t => +(-sg(s) * (TT0 + TT1 * p(t))).toFixed(4) + 0;
const kneeTw = s => t => +(-sg(s) * (KT0 + KT1 * p(t))).toFixed(4) + 0;
const P = build(DUR, {
  pelvis: t => r4(TOP.map((x, i) => x + (BOT[i] - x) * p(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], t => -6 * p(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: TOE, pitch: 0, pole: kneeW('left'), thighTwist: thighTw('left'), kneeTwist: kneeTw('left') },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -TOE, pitch: 0, pole: kneeW('right'), thighTwist: thighTw('right'), kneeTwist: kneeTw('right') },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: p });
export default {
  id: 'h-sumo-squat', name: '宽距相扑深蹲', nameEn: 'Sumo Squat',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors', 'glute-max', 'quadriceps'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.0, 0.22, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.16, k: 0.9, drift: 0, at: 2.25, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 860, cx: 512, cy: 540 },
  stillAt: 2.25,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'pelvis'],
    blobs: [{ j: 'leftAnkle', rx: 46, ry: 11, a: 0.6 }, { j: 'rightAnkle', rx: 46, ry: 11, a: 0.6 }],
    bands: [{ from: 'leftAnkle', to: 'rightAnkle', mid: 'pelvis', rx: 90, ry: 14, a: 0.25, dy: 4, sag: 0.0 }] },
  props: [],
  keyFrames: [0.1, 1.25, 2.25, 2.75],
  qa: {
    pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [],
    allowContact: ['handL|handR', 'forearmL|forearmR'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
