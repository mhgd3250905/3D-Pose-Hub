// SKIPPED in fitness-b11 (not passed after two rounds; see catalog/production/fitness-b11/README.md). Draft kept for the next attempt; no recipe.
// h-standing-shin-cradle 站姿抱小腿摇篮式 (Standing Shin Cradle) · fitness-b11 (2026-12-04, sandbox draft, Hark).
// Stand; shift onto the left leg (knee long, foot flat). Lift the right knee up and out, the right shin turns across the front of the
// body (knee to the right, ankle to the left, shin about level at lower-chest height). The left hand cradles the right ankle from
// below, the right forearm passes under the right knee (knee resting near the right elbow crease) - like holding a baby. Hold, let
// go, lower the leg, back to standing; then the other side (mirror). Loop 12 s, per side 6 s: shift 0-0.5, lift 0.5-1.7,
// hands on 1.3-1.95, hold to 4.3, hands off 4.3-4.85, lower 4.6-5.6, shift back 5.6-6.0 (hold ~2.4 s per side, not 5 s, so the
// whole loop stays within 12 s).
// Frame: head +Y, front +Z, body left +X. No solver, trunk upright (hips/chest not rotated) so world = rest + pelvis offset.
// Stance foot floor mode; the lifted leg is free (frame world): thigh/shin unit vectors slerp from the standing IK state through a
// knee-up state to the cradle state, so both segments keep their true lengths and the knee pole runs through the knee. The hands
// are free (frame world, palmAt) on points carried by the shin, so they ride with it.
import { armWrist, armDir, build, keys, REST, TH, SH, r4, DEG } from './_home-armfix-r1.mjs';
import { footRot } from '../lib/foot-orient.mjs';
const DUR = 12, HALF = 6;
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = a => mul(a, 1 / Math.hypot(...a));
const lerp = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const slerp = (a, b, u) => { const c = Math.max(-1, Math.min(1, dot(a, b))), om = Math.acos(c); if (om < 1e-4) return nrm(lerp(a, b, u));
  return add(mul(a, Math.sin((1 - u) * om) / Math.sin(om)), mul(b, Math.sin(u * om) / Math.sin(om))); };
const sgn = s => (s === 'left' ? 1 : -1);
const mx = (p, c) => (c === 'right' ? p : [-p[0], p[1], p[2]]);   // geometry written for the right leg cradled; mirror for left
// phase of each side: side A (t 0-6) cradles the right leg, side B (6-12) the left leg
const cradled = t => ((((t % DUR) + DUR) % DUR) < HALF ? 'right' : 'left');
const loc = t => (((t % DUR) + DUR) % DUR) % HALF;
const SHIFT = keys([[0, 0], [0.5, 1], [5.6, 1]], HALF), LIFT = keys([[0, 0], [0.5, 0], [1.7, 1], [4.6, 1], [5.6, 0]], HALF);
const GRIP = keys([[0, 0], [1.3, 0], [1.95, 1], [4.3, 1], [4.85, 0]], HALF);
const sh = t => SHIFT(loc(t)), e = t => LIFT(loc(t)), w = t => GRIP(loc(t));
// feet: ankles at +-0.09 (x), z 0.03; standing pelvis 0.952 (knees ~172 deg); on one leg the pelvis moves over the stance foot and
// rises so the stance knee is long (~177 deg)
const ANK_Y = 0.084, FX = 0.09, FZ = 0.03;
const HIPO = s => sub(REST.hip(s), REST.pelvis);
const reach = deg => Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos(deg * DEG));
const PY1 = ANK_Y + Math.sqrt(reach(177) ** 2) - HIPO('left')[1];
const pelvisA = u => [lerp(0, FX - HIPO('left')[0], u), lerp(0.952, PY1, u), FZ - HIPO('left')[2] + 0.0 * u];   // stance = left
const pelvis = t => r4(mx(pelvisA(sh(t)), cradled(t)));
// cradled (right) leg, side A geometry
const HIPR = sub(add(pelvisA(1), HIPO('right')), [0, 0, 0]);
function ik(H, A, pole) {
  const d = Math.hypot(...sub(A, H)), u = nrm(sub(A, H)); const al = (TH * TH - SH * SH + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TH * TH - al * al));
  const pv = sub(pole, H), v = nrm(sub(pv, mul(u, dot(pv, u)))); return add(add(H, mul(u, al)), mul(v, h));
}
const A0 = [-FX, ANK_Y, FZ];
const K0 = ik(HIPR, A0, add(HIPR, [0, -0.3, 0.8]));
const U0 = nrm(sub(K0, HIPR)), V0 = nrm(sub(A0, K0));
const U1 = nrm([-0.12, -0.05, 1]), V1 = nrm([0.05, -1, -0.12]);         // knee up in front, shin hanging
const UC = nrm([-0.2625, 0.829, 0.4937]), VC = nrm([1, 0.05, 0]);      // cradle: thigh up 56 deg / out 28 deg, shin level across to the left
const uOf = x => (x < 0.5 ? slerp(U0, U1, ss(x / 0.5)) : slerp(U1, UC, ss((x - 0.5) / 0.5)));
const vOf = x => (x < 0.45 ? slerp(V0, V1, ss(x / 0.45)) : slerp(V1, VC, ss((x - 0.45) / 0.55)));
// before the lift starts the free leg follows the pelvis shift with its foot fixed on the floor (IK)
function legA(t) {
  const x = e(t), P = pelvisA(sh(t)), H = add(P, HIPO('right'));
  if (x <= 1e-4) { const K = ik(H, A0, add(H, [0, -0.3, 0.8])); return { H, K, A: A0 }; }
  const K = add(H, mul(uOf(x), TH)), A = add(K, mul(vOf(x), SH)); return { H, K, A };
}
const leg = t => { const L = legA(t), c = cradled(t); return { H: mx(L.H, c), K: mx(L.K, c), A: mx(L.A, c) }; };
// foot of the lifted leg: flat at the start; in the cradle toes point forward/up, sole facing along the shin (ankle near 90 deg)
const TOEC = (() => { const s = VC, d = [0, 0.35, 1]; return nrm(sub(d, mul(s, dot(d, s)))); })();
const ROTC = { right: footRot(TOEC, VC, [0, -1, 0])[0], left: footRot(mx(TOEC, 'left'), mx(VC, 'left'), [0, -1, 0])[0] };
// both feet switch roles between sides while standing on both feet (e = 0): the 'free' description of a standing leg puts its
// ankle at the same floor point, so the mode change happens with the foot still
const foot = s => ({ mode: 'free', frame: 'world',
  ankle: t => r4(cradled(t) === s ? leg(t).A : [sgn(s) * FX, ANK_Y, FZ]),
  rot: [[ROTC[s][0], t => (cradled(t) === s ? +(ROTC[s][1] * ss((e(t) - 0.15) / 0.85)).toFixed(4) : 0)]],
  pole: t => { if (cradled(t) !== s) return r4([sgn(s) * 0.11, 0.5, 1.2]); const L = leg(t), M = lerp(L.H, L.A, 0.5); return r4(add(L.K, mul(sub(L.K, M), 3))); } });
// hands. Grip targets (side A): left palm under the right ankle (palm up); right forearm
// in front of / under the knee, its elbow crease hooked just outside and below the knee
const R = 0.053, FD = nrm([0.7, -0.35, 0.62]);
const gripA = (hs, t) => { const L = legA(t), s = nrm(sub(L.A, L.K));
  if (hs === 'left') return { palm: add(L.A, [0, -R, 0.0]), finger: nrm(sub([0.15, 0.1, 1], mul(s, dot([0.15, 0.1, 1], s)))), normal: [0, 1, 0], pole: [0.55, 0.95, 0.1] };
  // right: elbow crease just outside / below the knee (E), forearm wrapping forward and in under the front of the knee
  const E = add(L.K, [-0.105, -0.035, -0.035]), Wr = add(E, mul(FD, 0.2281)), S = [-0.187907 + L.H[0] + 0.081543, 1.370247 - 0.963525 + L.H[1] + 0.047589, 0.0045 + L.H[2] - 0.0042];
  const M = lerp(S, Wr, 0.5), nm = nrm(sub([-0.3, 1, -0.2], mul(FD, dot([-0.3, 1, -0.2], FD))));
  return { palm: add(Wr, mul(FD, 0.075)), finger: FD, normal: nm, pole: add(E, mul(sub(E, M), 3)) }; };
const grip = (hs, t) => { const c = cradled(t), g = gripA(c === 'right' ? hs : (hs === 'left' ? 'right' : 'left'), t);
  return { palm: mx(g.palm, c), finger: mx(g.finger, c), normal: g.normal, pole: mx(g.pole, c) }; };
// which hand holds the ankle: the one opposite the cradled leg; the other one goes under the knee
const handArms = s => ({ mode: 'free', frame: 'chest', wrist: r4(armWrist(s, 12, 9, 0.4855, 0.02)), finger: r4(armDir(s, 12, 9)),
  normal: [-sgn(s), 0, 0.1], poleUp: [sgn(s) * 0.4, 1.1, -0.35] });
const handGrip = s => ({ mode: 'free', frame: 'world', palmAt: t => r4(grip(s, t).palm), finger: t => r4(grip(s, t).finger),
  normal: t => r4(grip(s, t).normal), pole: t => r4(grip(s, t).pole) });
const hand = s => ({ plant: handArms(s), free: handGrip(s), w, blendPole: true, arc: 0.04, arcDir: [0, 0, 1] });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { lift: e });
export default {
  id: 'h-standing-shin-cradle', name: '站姿抱小腿摇篮式', nameEn: 'Standing Shin Cradle',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.5, 0.2, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.08, k: 1, at: 3, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['glute-max', 'glute-med'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  stillAt: 3, keyFrames: [0, 1, 3, 5.2, 9],
  qa: { pins: [], allowContact: ['handL|shinR', 'handL|footR', 'forearmR|shinR', 'forearmR|thighR', 'handR|shinR', 'handR|shinL', 'handR|footL', 'forearmL|shinL', 'forearmL|thighL', 'handL|shinL'] },
};
