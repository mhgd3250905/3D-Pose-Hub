// h-sumo-squat-overhead-reach 宽距深蹲起身举臂 (Sumo Squat to Overhead Reach) · fitness-r14-anti batch 27 (2026-12-06).
// Bodyweight wide-stance sumo squat (~1.8x shoulder width, toes turned out ~25 deg, feet planted flat 0.0 mm drift, knees tracking
// cleanly over toes): sink into a deep wide sumo squat (~90 deg knees) while lowering straight arms smoothly down through the sides;
// rise back to a tall wide stand while sweeping both straight arms (elbow >= 172 deg) wide out through the sides all the way overhead
// (palms facing inward at top), then lower smoothly back into the squat in a seamless 2-rep loop.
// Distinguish from: h-sumo-squat / h-db-sumo-squat (wide-stance sumo squat without sweeping arms overhead) and h-sumo-pry (static bottom hold).
// Frame: facing +Z, head +Y, body left = +X, floor y = 0. Loop 8.0 s (240 frames, 30 fps, 2 identical 4.0 s reps, exact f239 == f0).
import { build, TH, SH, UA, FA, sg, r4, REST } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { add, sub, mul, nrm, dot, cross, len, lerp, ez, bisect, bodyX } from './_fb4a-body.mjs';

const DUR = 8.0;
const D2R = Math.PI / 180;

export const CAL = {
  FX: 0.34,          // wide sumo stance (~1.8x shoulder width)
  TOE: 25,           // toes turned out 25 deg; knees track over toes
  ANK_Y: 0.084,      // floor ankle height for closed-form knee bisect
  KNEE_TOP: 174.5,   // tall wide stand (straight legs, zero reach clamp)
  KNEE_BOT: 90.0,    // deep controlled wide sumo squat
  LEAN_TOP: 2.0,     // upright tall stand torso lean (deg)
  LEAN_BOT: 14.0,    // natural proud-chest forward lean at bottom of sumo squat (deg)
  THETA_BOT: 24,     // straight arms cleanly beside outer thighs at squat bottom (deg from -Y)
  THETA_TOP: 172,    // straight arms overhead at shoulder width (deg from -Y, 8 deg open V clearing head)
  ELB_BEND: 5.0,     // straight arms (elbow ~175 deg >= 172 deg throughout loop)
};

// 2 identical 4.0 s reps (f0 == f239): 0.30 overhead stand -> 1.45 squat down (arms down via sides) -> 0.45 bottom hold ->
// 1.45 stand up (arms sweep wide via sides overhead) -> 0.35 overhead stand
function squatRep(u) {
  if (u < 0.30 || u > 3.65) return 0;
  if (u < 1.75) return ez((u - 0.30) / 1.45);
  if (u < 2.20) return 1;
  return 1 - ez((u - 2.20) / 1.45);
}
export const squatAt = t => squatRep(t % 4.0);
export const reachAt = t => 1 - squatAt(t);

const leanAt = t => lerp(CAL.LEAN_TOP, CAL.LEAN_BOT, squatAt(t));
const kneeDeg = (H, A) => {
  const d = len(sub(A, H));
  return Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R;
};
const ANK_L = [CAL.FX, CAL.ANK_Y, 0];

// Closed-form pelvis height solving exact target knee angle (zero solver warnings, 0.0 mm foot drift)
function pelAt(t) {
  const sq = squatAt(t);
  const targetKnee = lerp(CAL.KNEE_TOP, CAL.KNEE_BOT, sq);
  const pz = 0.01 - 0.055 * sq;
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt(t)]] };
  const py = bisect(y => kneeDeg(bodyX([0, y, pz], hips).hip('left'), ANK_L) - targetKnee, 0.45, 0.98);
  return r4([0, py, pz]);
}

// Calibrated bind-palm frame from _fb11h-raise.mjs (zero wrist seam / zero elbow pinch)
const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

// Straight arms sweeping smoothly through the coronal sides from beside thighs (u=0) -> wide T (u=0.5) -> straight overhead (u=1)
function armAt(s, t) {
  const u = reachAt(t);
  const g = sg(s);
  const th = lerp(CAL.THETA_BOT, CAL.THETA_TOP, u) * D2R;
  // Slight scapular-plane forward angle (+0.08*sin(th)) keeps shoulder contour smooth through the full 148 deg coronal arc
  const a = nrm([g * Math.sin(th), -Math.cos(th), 0.08 * Math.sin(th)]);
  const sM = Math.sin(Math.PI * u);
  // Smooth anatomical rotation of palm & elbow pit: inward at bottom -> forward-up through sides -> inward overhead
  const pit = nrm([-g * 0.55 * u, 0.55 * sM, 0.85]);
  const palm = nrm([-g * (1 - sM), 0.65 * sM, 0.76 * sM]);
  const np = nrm(sub(pit, mul(a, dot(pit, a))));
  const F = nrm(add(a, mul(np, Math.tan(CAL.ELB_BEND * D2R))));
  const n = nrm(sub(palm, mul(F, dot(palm, F))));
  const S = REST.shoulder(s);
  const E = add(S, mul(a, UA));
  const W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.30));
  const xL = s === 'left' ? F : mul(F, -1);
  const yL = mul(n, -1);
  const zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { W: r4(W), finger: r4(R(PF[s][0])), normal: r4(R(PF[s][1])), pole: r4(pole) };
}

const hand = s => ({
  mode: 'free',
  frame: 'chest',
  relax: 0,
  wrist: t => armAt(s, t).W,
  finger: t => armAt(s, t).finger,
  normal: t => armAt(s, t).normal,
  poleUp: t => armAt(s, t).pole,
});

const foot = s => ({
  mode: 'floor',
  at: [sg(s) * CAL.FX, 0],
  heading: sg(s) * CAL.TOE,
  pitch: 0,
  poleLow: [sg(s) * 0.82, 0.45, 1.0],
});

const P = build(DUR, {
  pelvis: pelAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], leanAt]] },
  chest: { waist: [[[1, 0, 0], t => +lerp(-2, -1, squatAt(t)).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { squat: squatAt, reach: reachAt });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-sumo-squat-overhead-reach',
  name: '宽距深蹲起身举臂',
  nameEn: 'Sumo Squat to Overhead Reach',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['quadriceps', 'adductors', 'glute-max', 'deltoids'], side: 'both', pulseTrack: 'squat', pulseBase: 0.3 },
  camera: {
    dir: [0.45, 0.16, 1.0],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.14, k: 0.90, drift: 0, at: 2.9, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 860, cx: 512, cy: 525 },
  stillAt: 2.9,
  shadow: { joints: ['leftToe', 'rightToe'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.10, 1.95, 2.90, 3.85],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: ['footL|floor', 'footR|floor'],
  },
};
