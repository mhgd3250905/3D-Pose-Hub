// h-bird-dog-crunch 鸟狗收膝碰肘 (Bird Dog Crunch) · fitness-b8 (2026-12-04, sandbox draft).
// Quadruped of w-bird-dog-gc1 (hands under the shoulders, knees under the hips, toes tucked; pelvis / pitch / kneeling ankle and
// both planted hands copied from it, file unchanged). One side: the RIGHT arm reaches forward and the LEFT leg back to level
// (elbow and knee straight), hold 1 s; then the right elbow and the left knee draw in under the belly and touch while the back
// rounds a little (waist flexion, the head rides with the chest, no separate nod); extend back to level, hold; return to the
// quadruped. Then the other side (left arm + right leg). Support hand and support knee never move.
// Head points +X, face down (-Y), body right = +Z, body left = -Z. Arms: chest frame, rest coordinates (+Y toward the head,
// +Z toward the floor, +X = body left). Legs: world frame, the left leg mirrors the right about the body midplane z = ZM.
// Loop 11 s: per side 0.2 s rest, 1.0 s out, 1.0 s hold, 0.9 s in, 0.3 s touch, 0.9 s out, 0.3 s hold, 0.9 s back (side B from 5.5 s).
import { build, keys } from '../lib/home-anim.mjs';
import { REST, r4, DEG, UA, FA } from '../lib/ss-geo.mjs';
const DUR = 11, ZM = -0.0041;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const lerp = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const n3 = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
const mz = (p, s) => (s === 'right' ? p : [p[0], p[1], 2 * ZM - p[2]]);          // right-leg world point -> side s
// per-side phases: e 0 planted -> 1 extended; c 0 extended -> 1 crunched (touch)
const E = t0 => keys([[0, 0], [t0 + 0.2, 0], [t0 + 1.2, 1], [t0 + 4.6, 1], [t0 + 5.5, 0]], DUR);
const C = t0 => keys([[0, 0], [t0 + 2.2, 0], [t0 + 3.1, 1], [t0 + 3.4, 1], [t0 + 4.3, 0]], DUR);
// side B first: right arm + left leg (0..5.5 s); side A: left arm + right leg (5.5..11 s)
const eArm = { right: E(0), left: E(5.5) }, cArm = { right: C(0), left: C(5.5) };
const eLeg = { left: eArm.right, right: eArm.left }, cLeg = { left: cArm.right, right: cArm.left };
// ---- legs (geometry of w-bird-dog-gc1, right side) ----
// LEG = hub thigh + shin (0.41 + 0.417, armfix lengths; the ankle is a literal world target), LIFT 0 = level
const HIPR = [-0.503, 0.443, 0.077], AN0 = [-0.868, 0.238, 0.077], LEG = 0.827, LIFT = 0;
const AN1 = [HIPR[0] - LEG * Math.cos(LIFT), HIPR[1] + LEG * Math.sin(LIFT), HIPR[2]];
const PO0 = [-0.159, -0.512, 0.077], PO1 = [-0.88, -0.45, 0.077];
// crunch (hub world, right-leg coordinates): the knee joint meets the opposite elbow under the belly. Knee on the thigh sphere
// (0.41 m) about the hip at the body midline (left knee at world z = -6 mm), shin folded back to a 35 deg knee, foot pointed
// (rot x 120) so the toes stay ~40 mm over the mat. The elbow (chest frame, below) sits 85 mm to the side of it (skin contact).
const KN = [-0.13, 0.296, 2 * ZM + 0.006], KA = 35, SH = 0.417;
const shA = Math.atan2(HIPR[1] - KN[1], HIPR[0] - KN[0]) + KA * DEG;
const ANC = [KN[0] + SH * Math.cos(shA), KN[1] + SH * Math.sin(shA), KN[2]];
const mid = lerp(HIPR, ANC, 0.5), POC = add(KN, mul(n3(sub(KN, mid)), 0.3));
const BOW = 0.07, CBOW = 0.12;
const legAt = (s, t) => { const e = ss(eLeg[s](t)), c = ss(cLeg[s](t));
  const ext = lerp(AN0, AN1, e); ext[1] += BOW * 4 * e * (1 - e);
  const a = lerp(ext, ANC, c), p = lerp(lerp(PO0, PO1, e), POC, c), rx = 62 + 30 * e + 28 * c;
  a[1] += CBOW * 4 * c * (1 - c); p[1] += 0.3 * 4 * c * (1 - c);   // the knee swings in high (no dip toward the mat on the way)
  return { a: mz(a, s), p: mz(p, s), rx }; };
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(legAt(s, t).a), rot: [[[1, 0, 0], t => +legAt(s, t).rx.toFixed(3)], [[0, 1, 0], 90]], pole: t => r4(legAt(s, t).p) });
// ---- arms (chest frame, rest coordinates) ----
const sgn = s => (s === 'left' ? 1 : -1);
const TILT = 7.778 * DEG, AR = 0.492,   // trunk pitch of gc1: the reaching arm ends level; AR a touch over UA+FA (0.485) so the hub locks the elbow straight
  DIR = [0, Math.cos(TILT), Math.sin(TILT)];
const WR = s => { const S = REST.shoulder(s); return [S[0] - sgn(s) * 0.02, S[1] + AR * DIR[1], S[2] + AR * DIR[2]]; };
// crunch: upper arm down and back toward the hips, a little inward; forearm folded forward under the face
// (world elbow target (-0.13, 0.296, 0.085) for the right arm, converted with the chest axes rest +Y = (0.991, 0.135, 0),
// rest +Z = (0.135, -0.991, 0), rest +X = -world Z); forearm folded forward under the face (elbow ~75 deg), hand ~0.3 m over the mat
const UAC = s => n3([-sgn(s) * 0.395, -0.417, 0.818]), FAC = s => n3([-sgn(s) * 0.15, 0.80, 0.058]);
const ELC = s => add(REST.shoulder(s), mul(UAC(s), UA)), WRC = s => add(ELC(s), mul(FAC(s), FA));
const armAt = (s, t) => { const c = ss(cArm[s](t)), S = REST.shoulder(s);
  const w = lerp(WR(s), WRC(s), c), f = n3(lerp(DIR, FAC(s), c));
  let nm = [-sgn(s), 0, 0]; const d = nm[0] * f[0] + nm[1] * f[1] + nm[2] * f[2]; nm = n3(sub(nm, mul(f, d)));
  const pu = lerp([sgn(s) * 0.45, 1.6, 0.3], add(ELC(s), mul(n3(sub(ELC(s), mul(add(S, WRC(s)), 0.5))), 0.3)), c);
  return { w, f, nm, pu }; };
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const hand = s => ({ plant: floorHand(s === 'right' ? 0.19 : -0.19),
  free: { mode: 'free', frame: 'chest', wrist: t => r4(armAt(s, t).w), finger: t => r4(armAt(s, t).f), normal: t => r4(armAt(s, t).nm), poleUp: t => r4(armAt(s, t).pu) },
  w: t => eArm[s](t), arc: 0.13, arcDir: [0.7, -0.7, 0] });
// back rounds a little at the touch: the pelvis tucks +ROUND about the hip joints (the pelvis root is moved so both hips, and with
// them the support knee, stay put), the chest turns -ROUND-PSI relative to it: -ROUND keeps its world pitch and -PSI lowers the
// shoulders back by what the tuck raised the waist joint (rest pelvis->waist 0.186 m, waist->shoulders 0.285 m), so the support
// hand stays locked with a straight arm. Lumbar + thoracic flexion = ROUND + PSI (~10 deg).
const ROUND = 6, rnd = t => ROUND * ss(Math.max(cArm.left(t), cArm.right(t)));
const psi = r => Math.asin(0.186 * Math.sin(r * DEG) / 0.285) / DEG;
const P0 = [-0.4559, 0.4495, -0.0041], OH = [-0.0478, -0.0019];          // hub hip joint - pelvis root at the 7.778 deg pitch
const pelvisAt = t => { const a = rnd(t) * DEG, c = Math.cos(a), s = Math.sin(a);
  return r4([P0[0] + OH[0] - (OH[0] * c - OH[1] * s), P0[1] + OH[1] - (OH[0] * s + OH[1] * c), P0[2]]); };
const P = build(DUR, {
  pelvis: pelvisAt,
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => +(7.778 + rnd(t)).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +(0.02 - rnd(t) - psi(rnd(t))).toFixed(4)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { extB: eArm.right, extA: eArm.left, crunch: t => Math.max(cArm.left(t), cArm.right(t)) });
const spec = {
  id: 'h-bird-dog-crunch', name: '鸟狗收膝碰肘', nameEn: 'Bird Dog Crunch',
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'erectors', 'glute-max'], side: 'both', pulseTrack: 'crunch', pulseBase: 0.3 },
  camera: { dir: [-0.2, 0.4, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftWrist', 'rightWrist'], pad: 0.13, k: 0.9, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 545 },
  stillAt: 1.8,
  props: [{ type: 'mat', at: [-0.4, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 1.8, 3.2, 4.0],
  qa: {
    pins: [{ c: 'handL', when: 'params.extA<0.001' }, { c: 'handR', when: 'params.extB<0.001' }],
    straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'forearmR|thighL', 'forearmL|thighR', 'upperArmR|thighL', 'upperArmL|thighR', 'forearmR|shinL', 'forearmL|shinR'],
  },
};
export default spec;
