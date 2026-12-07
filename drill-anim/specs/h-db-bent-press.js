// h-db-bent-press 哑铃侧弯推举 (Dumbbell Bent Press), right hand holds the dumbbell · fitness-r14 第二路 (Hark hark-r41, 2026-12-06,
// branch hark/fitness-r14-l2). App mirrors for the left side.
// Feet a bit wider than the shoulders (47 cm), both feet turned ~45 deg to the left. The dumbbell is racked at the front of the right
// shoulder, palm facing in, elbow under the bell. Push the hips back and out to the right, fold the chest down and forward toward the
// left; the dumbbell stays where it is in the room while the body drops away under it, so the right arm straightens on its own until
// it is locked and vertical with the trunk close to horizontal. Hold 1 s, stand up with the arm kept vertical and locked (bell
// overhead), then bend the elbow and bring the bell back to the shoulder along a small outward arc. The free left arm hangs toward
// the left foot without touching the leg. Right leg stays straight, the left knee bends a little at the bottom.
// Facing +Z, head +Y, body left = +X. Body (armfix-r1 rest, closed form, no solver), all driven by one fold progress u = tr(t):
// pelvis faces PY left, tilts PT about its front axis (left hip drops) and hinges H1 about its tilted left axis; waist hinges H2
// more, side-bends SB about the folded front axis and twists TW about the folded spine (right shoulder turns up); pelvis moves
// HX right / HZ back; pelvis height = the highest both legs reach at knee KR (right leg straight, the left knee takes the rest).
// Right arm in the world frame with a fixed hand orientation (forearm vertical, palm medial): wrist fixed in the room from the rack
// through the hold (rack point = lock-out point = folded right shoulder + vertical arm reach, offset so the dumbbell centre is over
// the shoulder); standing up, the wrist rides S(t) + that reach; standing, it lowers from overhead back to the rack.
// v5.grip right with a spec dumbbell on the grip channel (plate 40 mm, 0.30 m), as h-db-sit-up-press.
// Loop 8 s: 0.3 stand, 3.0 fold down, 1.0 hold, 2.0 stand up, 0.3 top, 1.1 lower to the shoulder, 0.3 stand.
import { build, keys, REST, UA, FA, TH, SH, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, bodyX, bisect, reach, ez, rotV } from './_fb3h-body.mjs';

const DUR = 8;
export const CAL = { PT: 30, PY: 15, H1: 60, H2: 35, SB: -20, TW: -30, HX: 0.10, HZ: 0.14, ANK: 0.0840, KR: 176, ER: 176,
  LAR: 0.47, CX: -0.09564, CY: -0.02992, DBZ: -0.006 };
const T0 = 0.3, T1 = 3.3, T2 = 4.3, T3 = 6.3, T4 = 6.6, T5 = 7.7;
export const tr = keys([[0, 0], [T0, 0], [T1, 1], [T2, 1], [T3, 0]], DUR);      // fold progress (hips back / right + trunk fold)
const D2R = Math.PI / 180;
const rv = (v, k, deg) => rotV(v, k, deg);
const LAT = rv([1, 0, 0], [0, 1, 0], CAL.PY), FR = rv([0, 0, 1], [0, 1, 0], CAL.PY);   // pelvis left / front axes (pelvis faces PY deg left)
// pelvis: side tilt PT about its front axis (left hip drops), then hinge H1 about its (tilted) left axis; waist: more hinge H2,
// side bend SB about the folded front axis, twist TW about the folded spine (right shoulder turns up)
const lat2 = u => rv(LAT, FR, -CAL.PT * u);
const fr2 = u => rv(rv(FR, FR, -CAL.PT * u), lat2(u), CAL.H1 * u);
const spine = u => rv(rv(rv([0, 1, 0], FR, -CAL.PT * u), lat2(u), (CAL.H1 + CAL.H2) * u), fr2(u), -CAL.SB * u);
const hipsU = u => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], CAL.PY], [FR, -CAL.PT * u], [lat2(u), CAL.H1 * u]] });
const waistU = u => [[lat2(u), CAL.H2 * u], [fr2(u), -CAL.SB * u], [spine(u), -CAL.TW * u]];
const FEET = { left: [0.235, 0.0], right: [-0.235, 0.0] };
const ankle = s => [FEET[s][0], CAL.ANK, FEET[s][1]];
const LR = reach(TH, SH, CAL.KR);
const memo = new Map();
// pelvis: hips back / right with the fold; height = the highest that both legs reach (right leg straight, left knee softens)
export function pelvisU(u) {
  const k = Math.round(u * 1e7); if (memo.has(k)) return memo.get(k);
  const px = -CAL.HX * u, pz = -CAL.HZ * u, h = hipsU(u), w = waistU(u);
  const f = s => py => Math.hypot(...sub(bodyX([px, py, pz], h, w).hip(s), ankle(s))) - LR;
  const P = [px, Math.min(bisect(f('right'), 0.3, 1.2), bisect(f('left'), 0.3, 1.2)), pz]; memo.set(k, P); return P;
}
export const BU = u => bodyX(pelvisU(u), hipsU(u), waistU(u));
export const S = t => BU(tr(t)).shoulder('right');
const LARM = reach(UA, FA, CAL.ER);
const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const S0 = BU(0).shoulder('right');
// the dumbbell stays put while the body folds under it: rack point = lock-out point straight above the folded right shoulder
// the grip centre (dumbbell handle) sits OFF = [0.030, 0.096, 0.006] m from the hand bone with this fixed hand orientation: the
// lock-out wrist is offset so the dumbbell itself is straight above the shoulder (arm a few degrees off vertical)
const OFFX = 0.030, OFFZ = 0.006, UP = [-OFFX, Math.sqrt(LARM * LARM - OFFX * OFFX - OFFZ * OFFZ), -OFFZ];
const W_BOT = add(BU(1).shoulder('right'), UP), W_RACK = W_BOT, W_TOP = add(S0, UP);
export function wristR(t) {
  if (t <= T2) return W_BOT;                                   // rack, fold down, hold: wrist fixed in the room
  if (t <= T4) return add(S(t), UP);                           // stand up: arm vertical and locked, bell over the shoulder
  const u = ez(lin(t, T4, T5));                                // standing: lower from overhead back to the shoulder, bowing out
  return add(add(W_TOP, mul(sub(W_RACK, W_TOP), u)), [-0.05 * Math.sin(Math.PI * u), 0, 0]);   // to the side (clear of the face)
}
// elbow pole: off the shoulder->wrist line toward the rack elbow direction (down / forward / out)
const POLE_DIR = nrm([-0.45, -0.35, 0.65]);
export function poleR(t) { const Sh = S(t), W = wristR(t), m = mul(add(Sh, W), 0.5); return add(m, mul(POLE_DIR, 0.35)); }
// fixed hand orientation in the room: forearm vertical, palm medial (+X), PF palm-frame table of h-db-sit-up-press (right)
const F = [0, 1, 0], N = [1, 0, 0], xL = mul(F, -1), yL = mul(N, -1), zL = cross(xL, yL);
const R3 = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
const FING = r4(nrm(R3([-0.98253144, 0.05483374, 0.17783482]))), NORM = r4(nrm(R3([-0.06068526, -0.99777448, -0.02762938])));
// free left arm: hangs (world direction) toward the left foot, in front of the shin, elbow a touch soft
// world direction -> chest(rest) frame: undo waist rotations (reverse order), then the hips rotation and basis
const toChest = (t, v) => { const u = tr(t); let d = v; for (const [ax, deg] of [...waistU(u)].reverse()) d = rv(d, ax, -deg);
  for (const [ax, deg] of [...hipsU(u).rot].reverse()) d = rv(d, ax, -deg); return d; };
export const LW = t => nrm([0.16 - 0.06 * tr(t), -1, 0.06 + 0.25 * tr(t)]);
const armL = t => { const Sh = REST.shoulder('left'), d = nrm(toChest(t, LW(t))); return { d, wrist: r4(Sh.map((x, i) => x + d[i] * CAL.LAR)) }; };
const left = { mode: 'free', frame: 'chest', relax: 0, wrist: t => armL(t).wrist, finger: t => r4(armL(t).d),
  normal: t => r4(toChest(t, [0.25, 0, -1])), poleUp: t => r4(toChest(t, [0.6, 0.2, -0.6])) };
const right = { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(wristR(t)), finger: FING, normal: NORM, pole: t => r4(poleR(t)) };
const P = build(DUR, {
  pelvis: t => r4(pelvisU(tr(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], CAL.PY], [FR.map(x => +x.toFixed(6)), t => +(-CAL.PT * tr(t)).toFixed(4)],
    [t => lat2(tr(t)).map(x => +x.toFixed(6)), t => +(CAL.H1 * tr(t)).toFixed(4)]] },
  chest: { waist: [[t => lat2(tr(t)).map(x => +x.toFixed(6)), t => +(CAL.H2 * tr(t)).toFixed(4)], [t => r4(fr2(tr(t))).map(x => +x.toFixed(6)), t => +(-CAL.SB * tr(t)).toFixed(4)],
    [t => spine(tr(t)).map(x => +x.toFixed(6)), t => +(-CAL.TW * tr(t)).toFixed(4)]] },
  hands: { left, right },
  feet: {
    left: { mode: 'floor', at: FEET.left, heading: 45, pitch: 0, pole: [0.9, 0.5, 0.9] },
    right: { mode: 'floor', at: FEET.right, heading: 45, pitch: 0, pole: [0.2, 0.5, 1.2] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { fold: tr, lock: t => (t >= T1 && t <= T4) ? 1 : 0 });
export const probe = { UP, S, BU, tr, pelvisU, wristR, poleR, W_RACK, W_BOT, W_TOP, LARM, FING, NORM, armL, T: [T0, T1, T2, T3, T4, T5] };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-db-bent-press', name: '哑铃侧弯推举', nameEn: 'Dumbbell Bent Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'fold', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 3.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.040, attach: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] }],
  keyFrames: [0.15, 2.0, 3.8, 6.45],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 172, when: 'params.lock>0.99' }, { j: 'knee.right', min: 170 }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
