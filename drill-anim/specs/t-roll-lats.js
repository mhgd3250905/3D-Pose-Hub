// t-roll-lats 泡沫轴滚压背阔肌 (foam roller lats, side of the upper back below the armpit) · foam roller r1 (2026-12-01), backlog, not in
// any App. Standard: tools/neck-relief-r1/standards/t-roll-lats.md.
// Lying on the LEFT side with the foam roller across the mat under the left side of the chest, just below the armpit; the left arm reaches
// long overhead along the floor (palm down), the left hip rests on the mat, knees bent about 90 deg and stacked, the top (right) hand
// rests on the top hip. The body slides slowly so the roller travels along the side from the lower ribs up toward the armpit (not into
// the armpit itself), and back. One side shown; the app mirrors for the other. 12 s loop = 2 slow passes.
// Frame of t-forearm-side-plank: body up (cranial) -> +X tilted up by the incline TH about +Z, body front -> +Z, body left -> down (-Y).
// The body is placed directly (no solver): for the side-of-chest skin point at rest height yc on the roller top (x = RX) and the side-of-
// hip skin point on the mat, the incline TH, the pelvis height and its x follow in closed form. Legs and the overhead arm are computed in
// the same frame: the legs lie level on the mat (their plane tilted by -TH against the trunk), the overhead wrist ends on the mat.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { MAT, TOP, roller, STATUS } from '../lib/foam-roller-r1.mjs';
// AR 0.482 (round 1: 0.47 bent the elbow to 152 deg)
// Y_LOW 1.14 (round 2: from 1.10 the rounded lower ribs still sank 13 mm into the roller at the start of the pass)
const DUR = 12, RX = 0.0, Y_LOW = 1.14, Y_HIGH = 1.24, PEL = [0, 0.9633, 0.0082], TH_L = 0.4097, SH_L = 0.4168, AR = 0.482;
const yc = keys([[0, Y_LOW], [0.4, Y_LOW], [3.0, Y_HIGH], [3.4, Y_HIGH], [5.6, Y_LOW], [6.0, Y_LOW], [6.4, Y_LOW], [9.0, Y_HIGH], [9.4, Y_HIGH], [11.6, Y_LOW]], DUR);
// left side-of-chest surface (V5 rest measure, z ~ 0): [y, x]; side of the hip (outer thigh just below the hip joint)
const SIDE = [[1.05, 0.1339], [1.1, 0.129], [1.15, 0.1307], [1.2, 0.1391], [1.25, 0.1569]];
const sideX = y => { for (let i = 0; i < SIDE.length - 1; i++) if (y <= SIDE[i + 1][0]) { const f = (y - SIDE[i][0]) / (SIDE[i + 1][0] - SIDE[i][0]); return SIDE[i][1] + (SIDE[i + 1][1] - SIDE[i][1]) * f; } return SIDE[SIDE.length - 1][1]; };
const HIP = [0.158, 0.90, 0.0], LIFT = 0.004;
const D2R = Math.PI / 180;
// body placement for contact height yc: rest point r -> world = P + (r.y - PEL.y)(cos, sin, 0) + r.x (sin, -cos, 0) + (0, 0, r.z - PEL.z)
// CORR: the side of the chest is rounded, so its lowest point is not the z ~ 0 profile point; round 1 measured the side 18.6 mm in the
// roller at yc 1.10 and 7.9 mm above it at 1.24, so the contact height target is shifted by that amount (linear in yc)
const CORR = y => 0.0186 + (y - 1.10) / 0.14 * (-0.0079 - 0.0186);
const place = t => { const y = yc(t), sx = sideX(y), H = TOP - MAT + CORR(y);
  // (y - HIP.y) sin - (sx - HIP.x) cos = H  ->  solve for th
  const a = y - HIP[1], b = -(sx - HIP[0]), R0 = Math.hypot(a, b), ph = Math.atan2(b, a), th = Math.asin(H / R0) - ph;
  const c = Math.cos(th), s = Math.sin(th);
  const Py = MAT + LIFT - ((HIP[1] - PEL[1]) * s - HIP[0] * c), Px = RX - ((y - PEL[1]) * c + sx * s);
  const W = r => [Px + (r[1] - PEL[1]) * c + r[0] * s, Py + (r[1] - PEL[1]) * s - r[0] * c, r[2] - PEL[2]];
  // world direction -> rest direction (inverse of the rotation)
  const toRest = v => [v[0] * s - v[1] * c, v[0] * c + v[1] * s, v[2]];
  return { th: th / D2R, P: [Px, Py, 0], W, toRest, c, s };
};
// legs (rest coords, carried by the pelvis): level on the mat -> 'down the body' horizontal is rest b = (-sin, -cos, 0); hips flexed 60,
// knees bent 90 deg; the top leg lies on the bottom one
const leg = (side, t) => { const B = place(t), b = [-B.s, -B.c, 0], Z = [0, 0, 1], hip = [side === 'left' ? 0.0815 : -0.0815, 0.9157, 0.0037];
  // the legs rise a little from the hip (knee 3 cm, ankle 2 cm above level): round 1 had the level bottom leg 6 mm and its foot 28 mm in
  // the floor (the thigh tapers toward the knee, so a level leg does not sit on the mat along its length)
  const U = [-B.c, B.s, 0], n3 = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const th = n3([0.5 * b[0] + 0.866 * Z[0] + 0.075 * U[0], 0.5 * b[1] + 0.866 * Z[1] + 0.075 * U[1], 0.5 * b[2] + 0.866 * Z[2]]), sh = n3([0.866 * b[0] - 0.5 * Z[0] + 0.05 * U[0], 0.866 * b[1] - 0.5 * Z[1] + 0.05 * U[1], 0.866 * b[2] - 0.5 * Z[2]]);
  const K = hip.map((x, i) => x + th[i] * TH_L), A = K.map((x, i) => x + sh[i] * SH_L * 0.995), M = hip.map((x, i) => (x + A[i]) / 2);
  const pole = K.map((x, i) => x + (x - M[i]) * 1.5);
  // foot follows the shin: shortest arc from the rest shin (0,-1,0) to sh, about the rest axis (-sh.z, 0, sh.x), as a world rotation
  const ax = [-sh[2], 0, sh[0]], al = Math.hypot(...ax), ang = Math.acos(Math.max(-1, Math.min(1, -sh[1]))) / D2R;
  const axW = [ax[0] * B.s + ax[1] * B.c, -ax[0] * B.c + ax[1] * B.s, ax[2]].map(x => x / al);
  return { ankle: A, pole, rot: [[axW, ang]] };
};
const footD = side => ({ mode: 'free', frame: 'hips', ankle: t => r4(leg(side, t).ankle), poleLow: t => r4(leg(side, t).pole),
  rot: [[[0, 0, 1], 0]] });
// bottom (left) arm overhead: wrist on the mat beyond the head, palm down; given in the chest (rest) frame
const SHL = [0.1879, 1.3702, -0.0042];
// round 2: the hand lies flat on the mat (fingers level, palm down) at the end of the sloping arm; round 1 pointed the fingers along the
// arm, down into the floor (hand 50 mm in it)
const armL = t => { const B = place(t), S = B.W(SHL), drop = S[1] - (MAT + 0.031), sa = Math.min(0.98, drop / AR), dW = [Math.sqrt(1 - sa * sa), -sa, 0.12];
  const n = Math.hypot(...dW), d = B.toRest(dW.map(x => x / n)), w = SHL.map((x, i) => x + d[i] * AR);
  const fl = Math.hypot(1, 0.12), f = B.toRest([1 / fl, 0, 0.12 / fl]), nrm = B.toRest([0, -1, 0]);
  return { wrist: w, finger: f, normal: nrm }; };
const P = build(DUR, {
  pelvis: t => r4(place(t).P),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => +place(t).th.toFixed(3)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'chest', wrist: t => r4(armL(t).wrist), finger: t => r4(armL(t).finger), normal: t => r4(armL(t).normal), poleUp: [0.6, 1.4, -0.4] },
    right: { mode: 'free', frame: 'hips', palmAt: [-0.147, 1.04, 0.02], finger: [0, -1, 0.1], normal: [1, 0, 0], poleUp: [-0.45, 1.2, -0.25] },
  },
  feet: { left: footD('left'), right: footD('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: t => (yc(t) - Y_LOW) / (Y_HIGH - Y_LOW) });
// the foot rot above is a placeholder (0 deg); the real per-frame foot rotation needs per-frame axes, so it is set on the base from t = 0
P.base.feet.left.rot = leg('left', 0).rot; P.base.feet.right.rot = leg('right', 0).rot;
export default {
  id: 't-roll-lats', name: '泡沫轴滚压背阔肌', nameEn: 'Foam Roller Lats',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats'], side: 'left', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [0.2, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.85, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'leftPalm', 'leftKnee'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.0, 0, 0.1], size: [1.83, 0.7, MAT] }, roller([RX, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 160 }], allowContact: ['thighL|thighR', 'shinL|shinR', 'shinL|thighR', 'handR|torso', 'forearmR|torso', 'upperArmL|torso'] },
  foamRoller: { ...STATUS },
};
