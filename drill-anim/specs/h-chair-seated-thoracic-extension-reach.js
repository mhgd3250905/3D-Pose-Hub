// h-chair-seated-thoracic-extension-reach 坐椅持物胸椎后仰 (Seated Chair Thoracic Extension Reach) · fitness-r14-anti batch 25 (2026-12-06).
// Seated on the front half of a chair, feet flat on the floor with knees ~90 deg, pelvis planted on the seat throughout (no lift).
// Both hands hold the two ends of a single dumbbell (or thick book in text), arms straight (elbow >= 172 deg) raised forward-upward
// at ~45 deg. With hips and legs completely still, upper back extends backward and chest opens upward over 3 s (primarily thoracic
// extension without excessive lumbar arch, arms moving back together with the upper body), holds 1 s, and returns to upright over 2 s.
// Distinguish from: h-chair-tspine (kneeling on mat with elbows resting on chair seat).
// Frame: facing +Z, head +Y, body left = +X. Loop 6.0 s (180 frames, 30 fps) = 1 real-tempo 3-1-2 rep (f179 == f0).
import { build, sg, r4, REST } from './_home-armfix-r1.mjs';
import { UA, FA } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';
import { ez, lerp, add, sub, mul, nrm, dot, cross } from './_fb4a-body.mjs';

const DUR = 6.0;
const D2R = Math.PI / 180;

export const CAL = {
  SEAT_Y: 0.45,
  CHAIR_Z: -0.06,
  PEL: [0, 0.594, 0.06],      // front half of chair seat (seat spans z in [-0.28, +0.16]); thighs/glutes flush on seat
  FOOT_X: 0.145,
  FOOT_Z: 0.45,               // knees ~90 deg, feet flat on floor
  LUM: 5,                     // minimal lumbar extension (deg) so low back does not excessively collapse/arch
  THOR: 26,                   // primary upper-back thoracic extension (deg) -> total ~31 deg smooth chest opening
  ELEV0: 45,                  // starting arm angle forward-upward above horizontal (deg)
  ELEV1: 52,                  // gentle extra shoulder opening in chest frame -> world arm sweeps 45 -> ~83 deg with upper back
  ELB_BEND: 5.2,              // straight arms (elbow ~174.8 deg >= 172 deg, zero reach clamp)
  INWARD: 0.068,              // slight inward arm convergence from shoulders (±0.188) to dumbbell ends (±0.155)
  DB_LEN: 0.31,               // dumbbell total length (~0.292 m across outer hex faces -> snug between both palms at ±0.155)
  DB_PLATE: 0.052,            // hex plate radius
  DB_OFF: [-0.086, -0.155, 0],// dumbbell center in rightHand local space (-X fingers, -Y inward palm normal)
  HEAD_COMP: 10,              // gentle chin control relative to extended chest (+ = chin toward chest -> net ~21 deg upward gaze)
};

// Tempo 3-1-2 within 6.0 s (180 frames): 0.10 upright -> 2.90 open (3 s phase) -> 1.00 hold -> 1.90 return (2 s phase) -> 0.10 upright
function extAt(t) {
  if (t < 0.10 || t > 5.90) return 0;
  if (t < 3.00) return ez((t - 0.10) / 2.90);
  if (t < 4.00) return 1;
  return 1 - ez((t - 4.00) / 1.90);
}

// Calibrated bind-palm frame from _fb11h-raise.mjs (zero wrist seam / zero elbow pinch)
const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

function armAt(s, t) {
  const u = extAt(t);
  const el = lerp(CAL.ELEV0, CAL.ELEV1, u) * D2R;
  const a = nrm([-sg(s) * CAL.INWARD, Math.sin(el), Math.cos(el)]);
  // Elbow pit faces upward-inward so elbows point cleanly downward-outward
  const pit = nrm([-sg(s) * 0.18, Math.cos(el), -Math.sin(el)]);
  const np = nrm(sub(pit, mul(a, dot(pit, a))));
  const F = nrm(add(a, mul(np, Math.tan(CAL.ELB_BEND * D2R))));
  // Palms face directly inward toward each other cradling the two dumbbell ends
  const palm = [-sg(s), 0, 0];
  const n = nrm(sub(palm, mul(F, dot(palm, F))));
  const S = REST.shoulder(s);
  const E = add(S, mul(a, UA));
  const W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.3));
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

const P = build(DUR, {
  pelvis: CAL.PEL,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: {
    body: [[[1, 0, 0], t => +(-CAL.LUM * extAt(t)).toFixed(4)]],
    waist: [[[1, 0, 0], t => +(-CAL.THOR * extAt(t)).toFixed(4)]],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [CAL.FOOT_X, CAL.FOOT_Z], heading: 5, pitch: 0, poleLow: [0.16, 0.55, 1.0] },
    right: { mode: 'floor', at: [-CAL.FOOT_X, CAL.FOOT_Z], heading: -5, pitch: 0, poleLow: [-0.16, 0.55, 1.0] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { ext: extAt });

// Ergonomic cupped fingers cradling the two outer hex ends of the dumbbell
const CUP_END = [18, 28, 22, 4, 18, 28, 22, 1, 18, 28, 22, 3, 18, 28, 22, 6, 24, 18, 20];
const cupTrack = perFrame(DUR, () => CUP_END);
const headTrack = perFrame(DUR, t => [+lerp(0, CAL.HEAD_COMP, extAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-chair-seated-thoracic-extension-reach',
  name: '坐椅持物胸椎后仰',
  nameEn: 'Seated Chair Thoracic Extension Reach',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headTrack, hands: { left: cupTrack, right: cupTrack } },
  highlight: { groups: ['erectors', 'deltoids', 'chest'], side: 'both', pulseTrack: 'ext', pulseBase: 0.3 },
  camera: {
    dir: [0.85, 0.22, 0.52],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 0.90, drift: 0, at: 3.5, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 840, cx: 512, cy: 520 },
  stillAt: 3.5,
  shadow: { joints: ['leftToe', 'rightToe'], blobs: [], bands: [] },
  props: [
    { type: 'chair', at: [0, 0, CAL.CHAIR_Z], yaw: 0, height: CAL.SEAT_Y, width: 0.46, depth: 0.44, back: 0.38 },
    { type: 'dumbbell', length: CAL.DB_LEN, plate: CAL.DB_PLATE, attach: 'rightHand', offset: CAL.DB_OFF, rot: [[[0, 0, 1], -90]] },
  ],
  keyFrames: [0.05, 1.5, 3.5, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: ['pelvis|chair', 'thighL|chair', 'thighR|chair', 'footL|floor', 'footR|floor', 'handL|dumbbell', 'handR|dumbbell'],
  },
};
