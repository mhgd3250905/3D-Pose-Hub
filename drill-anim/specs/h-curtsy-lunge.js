// h-curtsy-lunge 交叉后撤弓步 (Curtsy Lunge) · fitness-r14-anti batch 28 (2026-12-06).
// Bodyweight alternating curtsy lunge: stand tall with feet hip-width apart; step one foot diagonally back and across behind the
// planted standing leg onto the ball of the rear foot, bend both knees into a controlled lunge (front knee tracking straight over
// the front toes without valgus, rear knee hovering cleanly above the floor, hips & chest square forward, hands held naturally in
// front of the chest for counterbalance), drive through the planted front foot to stand back to center, then alternate sides.
// Rep 1 (0..4 s): RIGHT foot crosses back behind planted LEFT leg; Rep 2 (4..8 s): LEFT foot crosses back behind planted RIGHT leg.
// Distinguish from: h-reverse-lunge (straight-back reverse lunge in sagittal plane) and h-lateral-step-lunge (wide side step lunge).
// Frame: facing +Z, head +Y, body left = +X, floor y = 0. Loop 8.0 s (240 frames, 30 fps, exact f239 == f0).
import { build, keys, UA, FA, sg, r4, REST } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { add, sub, mul, nrm, dot, cross } from './_fb4a-body.mjs';

const DUR = 8.0;
const D2R = Math.PI / 180;

export const CAL = {
  FX: 0.105,         // standing foot half-width
  CROSS_X: 0.275,    // crossed rear foot X behind opposite leg (+17 cm past standing foot -> clear curtsy cross)
  ZB: 0.58,          // rear step back distance (m)
  LIFT: 0.055,       // foot swing lift clearance (m)
  PEL_Y0: 0.953,     // tall standing pelvis height (~173-175 deg straight legs, zero crouch, zero reach clamp)
  DROP_STEP: 0.093,  // pelvis drop during step reach (preserves exact 0.605 m bottom height + prevents mid-step reach clamp)
  DROP_LUNGE: 0.255, // pelvis drop into curtsy lunge bottom (f063/f183 identical to R1 10/10)
};

const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// Per-rep phases (t in 0..4 s): step progress U, lunge depth Dp
const U = keys([[0, 0], [0.15, 0], [1.05, 1], [2.95, 1], [3.85, 0], [4.0, 0]], 4);
const Dp = keys([[0, 0], [0.40, 0], [1.90, 1], [2.30, 1], [3.60, 0], [4.0, 0]], 4);
const local = t => ((t % DUR) + DUR) % DUR;
const repOf = t => (local(t) < 4 ? 'right' : 'left');   // Rep 1 steps RIGHT behind LEFT; Rep 2 steps LEFT behind RIGHT
const uSide = s => t => (repOf(t) === s ? U(local(t) % 4) : 0);
const dAt = t => Dp(local(t) % 4);
const uR = uSide('right');
const uL = uSide('left');
const stepAt = t => (repOf(t) === 'right' ? uR(t) : uL(t));
const sideSign = t => (repOf(t) === 'right' ? 1 : -1); // +1 when LEFT leg is planted front leg (Rep 1), -1 when RIGHT is planted (Rep 2)

// Rear foot pitch: ball of foot planted, heel lifted smoothly during step-back and lunge descent
const pitchOf = (uu, dd) => 42 * sm((uu - 0.50) / 0.50) + 16 * dd;
const toeDz = p => -0.075 * Math.sin(p * D2R) + 0.16 * Math.cos(p * D2R);

// Curtsy stepping foot: moves backward (-Z) first via pow(0.72) and crosses over laterally via pow(1.45) so swinging shin clears standing leg cleanly
const foot = s => {
  const g = sg(s); // +1 left, -1 right
  const uu = s === 'right' ? uR : uL;
  const dd = t => (repOf(t) === s ? dAt(t) : 0);
  const pit = t => pitchOf(uu(t), dd(t));
  const at = t => {
    const v = sm(uu(t) / 0.92);
    const xStart = g * CAL.FX;
    const xEnd = -g * CAL.CROSS_X; // crosses behind the opposite leg!
    const x = xStart + (xEnd - xStart) * Math.pow(v, 1.45);
    const zToeBack = -CAL.ZB + toeDz(42);
    const zBack = zToeBack - toeDz(pit(t));
    const z = zBack * Math.pow(v, 0.85);
    return r4([x, z]);
  };
  const heading = t => +(g * 4 - g * 12 * sm(uu(t) / 0.92)).toFixed(2);
  const lift = t => +(CAL.LIFT * Math.sin(Math.PI * sm(uu(t) / 0.92))).toFixed(4);
  // Planted front knee points straight over front toes (+Z); crossed rear knee aims behind & cleanly clear of front calf
  const poleLow = t => {
    const v = sm(uu(t) / 0.92);
    const px = g * 0.14 * (1 - v) + (-g * 0.24) * v;
    const pz = 1.0 * (1 - v) + 0.65 * v;
    return r4([px, 0.48, pz]);
  };
  return { mode: 'floor', at, heading, pitch: pit, lift, poleLow };
};

// Athletic counterbalance hands held cleanly in front of upper abdomen/lower chest (zero torso/hip clipping, unobstructed hip silhouette)
const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

function guardHand(s) {
  const g = sg(s);
  const S = REST.shoulder(s);
  const W = [g * 0.085, 1.215, 0.245];
  const u0 = sub(W, S), d = Math.hypot(...u0), u = mul(u0, 1 / d);
  const ap = (UA * UA - FA * FA + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(1e-6, UA * UA - ap * ap));
  const pref = nrm([g * 0.60, -0.75, -0.25]);
  const nBend = nrm(sub(pref, mul(u, dot(pref, u))));
  const E = add(add(S, mul(u, ap)), mul(nBend, h));
  const pole = add(E, mul(nBend, 0.30));
  const F = nrm(sub(W, E));
  const palm0 = [-g, -0.15, -0.25];
  const n = nrm(sub(palm0, mul(F, dot(palm0, F))));
  const xL = s === 'left' ? F : mul(F, -1);
  const yL = mul(n, -1);
  const zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return {
    mode: 'free',
    frame: 'chest',
    relax: 0,
    wrist: r4(W),
    finger: r4(R(PF[s][0])),
    normal: r4(R(PF[s][1])),
    poleUp: r4(pole),
  };
}

const P = build(DUR, {
  pelvis: t => {
    const b = stepAt(t), dd = dAt(t), sgFront = sideSign(t);
    const px = sgFront * (0.045 * b + 0.020 * dd);
    const py = CAL.PEL_Y0 - CAL.DROP_STEP * b - CAL.DROP_LUNGE * dd;
    const pz = 0.01 - 0.18 * b - 0.04 * dd;
    return r4([px, py, pz]);
  },
  hips: {
    up: [0, 1, 0],
    front: [0, 0, 1],
    rot: [
      [[1, 0, 0], t => +(2 + 5 * stepAt(t) + 6 * dAt(t)).toFixed(3)],
      [[0, 1, 0], t => +(-sideSign(t) * 6 * dAt(t)).toFixed(3)], // subtle natural 6 deg hip follow while chest stays square forward
    ],
  },
  chest: {
    waist: [
      [[1, 0, 0], -2],
      [[0, 1, 0], t => +(sideSign(t) * 6 * dAt(t)).toFixed(3)], // counter-rotate chest so shoulders/chest face squarely forward +Z
    ],
  },
  hands: { left: guardHand('left'), right: guardHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: dAt, uR, uL });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-curtsy-lunge',
  name: '交叉后撤弓步',
  nameEn: 'Curtsy Lunge',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['glute-med', 'glute-max', 'quadriceps'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: {
    dir: [0.50, 0.16, 1.0],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.17, k: 0.90, drift: 0, at: 2.1, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 840, cx: 512, cy: 520 },
  stillAt: 2.1,
  shadow: { joints: ['leftToe', 'rightToe'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.10, 2.10, 6.10, 7.90],
  qa: {
    pins: [{ c: 'footL', when: 'params.uL<0.001' }, { c: 'footR', when: 'params.uR<0.001' }],
    allowContact: ['footL|floor', 'footR|floor'],
  },
};
