// SKIPPED in fitness-b11 (not passed after two rounds; see catalog/production/fitness-b11/README.md). Draft kept for the next attempt; no recipe.
// h-floor-seated-twist 坐地半鱼王扭转 (Seated Half Lord of the Fishes Twist) · fitness-b11 (2026-12-04, sandbox draft, Hark).
// Long sit on the mat, fingertips on the mat beside the hips. Set-up: bend the right knee (right foot flat), fold the left leg under
// it (left knee forward on the mat, left foot on its outer edge beside the right hip), step the right foot over the left knee
// (flat, outside the left knee). Twist: chest turns right (waist yaw 55 deg, head rides with the chest, neck neutral), the right
// fingertips move behind the sacrum, the left arm comes across with the elbow against the outside of the right knee, forearm up.
// Hold, unwind, unfold back to the long sit. One side per loop (the left-twist side is the mirror image).
// Loop 12 s: legs in 0.3-2.9 (right knee up 0.3-1.0, left leg folds 0.9-2.1, right foot over 2.0-2.9), twist in 3.0-4.0,
// hold 4.0-7.0, unwind 7.0-7.8, legs out 7.8-10.4 (reverse order), long sit to 12.
// Frame: head +Y, front +Z, body left +X. Seated pelvis 0.115 m (sit bones on the mat), hip joints placed as in h-double-pigeon (b6). No solver. Feet free in world
// (ankle + rotation), knees solved by the engine's 2-bone IK with a pole through the knee computed here, so every knee position
// used below is the rendered one. Pelvis fixed (sit bones never move).
import { build, keys, sg, r4, DEG } from './_home-armfix-r1.mjs';
import { TH, SH } from './_home-armfix-r1.mjs';
const DUR = 12, PY = 0.115, AY = 0.090;   // AY: flat-foot ankle height on the 6 mm mat
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => mul(a, 1 / Math.hypot(...a));
const lerp = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const seg = (t, a, b) => ss((t - a) / (b - a));
const HIP = s => [sg(s) * 0.081543, PY - 0.04759, -0.00453];
function ik(H, A, pole) {
  const d = Math.hypot(...sub(A, H)), u = nrm(sub(A, H)); const al = (TH * TH - SH * SH + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TH * TH - al * al));
  const pv = sub(pole, H), v = nrm(sub(pv, mul(u, dot(pv, u)))); return add(add(H, mul(u, al)), mul(v, h));
}
// ---- quaternions for foot orientation (rest foot: toes +Z, sole -Y, left +X)
const qFromM = m => { const [[a, b, c], [d, e, f], [g, h, i]] = m, tr = a + e + i; let q;
  if (tr > 0) { const S = Math.sqrt(tr + 1) * 2; q = [S / 4, (h - f) / S, (c - g) / S, (d - b) / S]; }
  else if (a > e && a > i) { const S = Math.sqrt(1 + a - e - i) * 2; q = [(h - f) / S, S / 4, (b + d) / S, (c + g) / S]; }
  else if (e > i) { const S = Math.sqrt(1 + e - a - i) * 2; q = [(c - g) / S, (b + d) / S, S / 4, (f + h) / S]; }
  else { const S = Math.sqrt(1 + i - a - e) * 2; q = [(d - b) / S, (c + g) / S, (f + h) / S, S / 4]; } return q; };
// orientation with toes along `toe` and the rest direction `rest` (unit, perpendicular to Z) facing `down`
function qFoot(toe, down, rest) {
  const z = nrm(toe), dn = nrm(sub(down, mul(z, dot(down, z))));
  // image of rest axis -Y / +X: rest is [0,-1,0] (sole) or [+-1,0,0] (an edge)
  let yImg, xImg;
  if (rest[1] === -1) { yImg = mul(dn, -1); xImg = crs(yImg, z); }
  else { xImg = mul(dn, rest[0]); yImg = crs(z, xImg); }
  return qFromM([[xImg[0], yImg[0], z[0]], [xImg[1], yImg[1], z[1]], [xImg[2], yImg[2], z[2]]]);
}
const qSlerp = (a, b, u) => { let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (c < 0) { b = b.map(x => -x); c = -c; }
  if (c > 0.9995) { const q = a.map((x, i) => x + (b[i] - x) * u), l = Math.hypot(...q); return q.map(x => x / l); }
  const om = Math.acos(c), s1 = Math.sin((1 - u) * om) / Math.sin(om), s2 = Math.sin(u * om) / Math.sin(om); return a.map((x, i) => x * s1 + b[i] * s2); };
const qAA = q => { const w = Math.max(-1, Math.min(1, q[0])), ang = 2 * Math.acos(w), s = Math.sqrt(1 - w * w);
  return s < 1e-6 ? [[0, 1, 0], 0] : [[q[1] / s, q[2] / s, q[3] / s], ang / DEG]; };
// ---- leg states (ankle, knee pole point, foot quaternion)
const ST = s => ({ A: [sg(s) * 0.10, 0.078, 0.79], P: [sg(s) * 0.12, 0.9, 0.5], q: qFoot([0, 1, 0.25], [0, 0, 1], [0, -1, 0]) });   // long sit, toes up, heel down
const RFLAT = { A: [-0.13, AY, 0.42], P: [-0.15, 0.9, 0.7], q: qFoot([0.05, 0, 1], [0, -1, 0], [0, -1, 0]) };
// left leg folded on the mat: knee forward on the mat, shin back toward the right hip, foot on its outer edge (toes back)
const KB = (() => { const H = HIP('left'), x = 0.0, y = 0.095; return [x, y, H[2] + Math.sqrt(TH * TH - (x - H[0]) ** 2 - (y - H[1]) ** 2)]; })();
const AB = (() => { const x = -0.2, y = 0.093; return [x, y, KB[2] - Math.sqrt(SH * SH - (x - KB[0]) ** 2 - (y - KB[1]) ** 2)]; })();
const BOT = { A: AB, P: add(KB, mul(sub(KB, lerp(HIP('left'), AB, 0.5)), 3)), q: qFoot(add(nrm(sub(AB, KB)), [0, -0.15, 0]), [0, -1, 0], [1, 0, 0]) };
// right foot planted flat outside the left knee
const AT = [0.16, AY, 0.27];
const TOP = { A: AT, P: [0.02, 0.9, 0.25], q: qFoot([0.12, 0, 1], [0, -1, 0], [0, -1, 0]) };
// a move between two states over [a, b] with a lift arc (ankle), the pole and the foot rotation blended
const mv = (S0, S1, t, a, b, lift) => { const u = seg(t, a, b), A = lerp(S0.A, S1.A, u); A[1] += lift * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a))));
  return { A, P: lerp(S0.P, S1.P, u), q: qSlerp(S0.q, S1.q, u) }; };
// left leg: long sit -> fold (0.9-2.1) ... unfold (8.6-9.8). The ankle first slides back along the mat on the outside, then in to
// the right hip, passing under the right (bent) knee
const MIDL = { A: [0.05, 0.075, 0.42], P: [0.6, 0.6, 0.35], q: qFoot([-0.3, 0.2, -1], [0, -1, 0], [1, 0, 0]) };
function legL(t) {
  if (t < 0.9 || t >= 9.8) return ST('left');
  if (t < 1.5) return mv(ST('left'), MIDL, t, 0.9, 1.5, 0.02);
  if (t < 2.1) return mv(MIDL, BOT, t, 1.5, 2.1, 0.015);
  if (t < 8.6) return BOT;
  if (t < 9.2) return mv(BOT, MIDL, t, 8.6, 9.2, 0.015);
  return mv(MIDL, ST('left'), t, 9.2, 9.8, 0.02);
}
function legR(t) {
  if (t < 0.3 || t >= 10.4) return ST('right');
  if (t < 1.0) return mv(ST('right'), RFLAT, t, 0.3, 1.0, 0.03);
  if (t < 2.0) return RFLAT;
  if (t < 2.9) return mv(RFLAT, TOP, t, 2.0, 2.9, 0.2);
  if (t < 7.8) return TOP;
  if (t < 8.7) return mv(TOP, RFLAT, t, 7.8, 8.7, 0.2);
  if (t < 9.7) return RFLAT;
  return mv(RFLAT, ST('right'), t, 9.7, 10.4, 0.03);
}
const legOf = (s, t) => { t = ((t % DUR) + DUR) % DUR; return s === 'left' ? legL(t) : legR(t); };
const kneeOf = (s, t) => { const L = legOf(s, t); return ik(HIP(s), L.A, L.P); };
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(legOf(s, t).A),
  rot: [[t => r4(qAA(legOf(s, t).q)[0]), t => +qAA(legOf(s, t).q)[1].toFixed(3)]],
  pole: t => { const L = legOf(s, t), K = ik(HIP(s), L.A, L.P), M = lerp(HIP(s), L.A, 0.5); return r4(add(K, mul(sub(K, M), 3))); } });
// ---- twist
const tw = keys([[0, 0], [3.0, 0], [4.0, 1], [7.0, 1], [7.8, 0]], DUR);
const YAW = 55;
// world shoulder after the waist yaw (waist joint seated = REST.waist shifted by the pelvis drop)
const OFF = 0.963525 - PY;
const WST = [0, 1.08554168 - OFF, 0.0040458 - 0.008229];
const shoulderW = (s, a) => { const o = [sg(s) * 0.187907, 1.370247 - 1.08554168, -0.004196 - 0.0040458], c = Math.cos(a * DEG), n = Math.sin(a * DEG);
  return add(WST, [o[0] * c + o[2] * n, o[1], -o[0] * n + o[2] * c]); };
// left arm in the twist: elbow on the outside (right side) of the right knee, a little in front; forearm up, palm facing right
const UA = 0.2567805323, FA = 0.2280465039;
function leftArm() {
  const K = kneeOf('right', 5), S = shoulderW('left', -YAW);
  const tgt = add(K, [-0.085, -0.02, 0.05]), E = add(S, mul(nrm(sub(tgt, S)), UA));
  const fd = nrm([-0.05, 1, 0.25]), W = add(E, mul(fd, FA));
  const M = lerp(S, W, 0.5); return { W, fd, pole: add(E, mul(sub(E, M), 3)), E };
}
const LA = leftArm();
const sideTip = s => ({ mode: 'fingertips', floor: 0, clear: 0.011, at: [sg(s) * 0.235, -0.02], finger: [0, -1, -0.35], normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.5, 1.0, -0.4] });
const backTip = { mode: 'fingertips', floor: 0, clear: 0.011, at: [-0.12, -0.26], finger: [0, -1, -0.4], normal: [0, -0.371, 0.928], poleUp: [-0.3, 1.0, -0.6] };
const wL = keys([[0, 0], [3.0, 0], [3.9, 1], [7.0, 1], [7.8, 0]], DUR);
const wR = keys([[0, 0], [3.0, 0], [3.4, 1], [3.5, 1], [3.95, 0], [7.0, 0], [7.35, 1], [7.45, 1], [7.8, 0]], DUR);
const behind = t => { t = ((t % DUR) + DUR) % DUR; return t >= 3.45 && t < 7.4; };
const hands = {
  left: { plant: sideTip('left'), free: { mode: 'free', frame: 'world', wrist: r4(LA.W), finger: r4(LA.fd), normal: r4(nrm(crs(LA.fd, [0, 0, 1]))).map(x => -x), pole: r4(LA.pole) },
    w: wL, blendPole: true, arc: 0.06 },
  right: { plant: { ...sideTip('right'), at: t => (behind(t) ? backTip.at : sideTip('right').at), finger: t => (behind(t) ? backTip.finger : sideTip('right').finger),
      poleUp: t => (behind(t) ? backTip.poleUp : sideTip('right').poleUp) },
    free: { mode: 'free', frame: 'chest', wrist: [-0.36, 1.0, -0.12], finger: [-0.2, -1, -0.3], normal: [1, 0, 0], poleUp: [-0.5, 1.1, -0.4] },
    w: wR, arc: 0.04 },
};
const controls = build(DUR, {
  pelvis: [0, PY, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[0, 1, 0], t => -YAW * tw(t)], [[1, 0, 0], t => -2 * tw(t)]] },
  hands,
  feet: { left: foot('left'), right: foot('right') },
}, { twist: tw });
export default {
  id: 'h-floor-seated-twist', name: '坐地半鱼王扭转', nameEn: 'Seated Half Lord of the Fishes Twist',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.45, 0.45, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.06, k: 1, at: 5.5, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 800, cx: 512, cy: 540 },
  props: [{ type: 'mat', at: [0, 0, 0.25], size: [1.0, 1.5, 0.006] }],
  highlight: { groups: ['obliques'], side: 'both', pulseTrack: 'twist', pulseBase: 0.3 },
  stillAt: 5.5, keyFrames: [0, 2.0, 2.9, 5.5, 8.7],
  qa: { pins: [], allowContact: ['upperArmL|thighR', 'forearmL|thighR', 'shinR|thighL', 'footR|thighL', 'shinL|thighR', 'footL|thighR'] },
};
