// neck-relief r1 (2026-12-01): helpers for the standing neck / upper-trapezius relief specs (t-standing-levator-stretch,
// t-standing-neck-extensor-stretch, t-standing-chin-tuck, t-standing-shrug-release, t-standing-neck-isometric). Pure math, no browser.
// The hub rig keeps the head rigid with the chest; the head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js:
// [flex, lat, rot] split neck 45 % / head 55 % in the torso frame, optional [.., neckFlex, headFlex] extra per-bone flexion).
// Hands that rest on the head are placed on the V5 head surface after that motion, from contact points measured on
// coach-v3r3-wristfix.glb (head-weighted vertices, moved into the standing scene below). Frame: head +Y, front +Z, body left +X.
import { armWrist, armDir, sg, r4, REST } from './home-anim.mjs';
import { win, V } from './flare2-r2.mjs';
export { win, V, sg, r4 };

// standing pose shared by the five specs (same as t-standing-neck-side-stretch)
export const PELY = 0.957, FX = 0.10;
// V5 neck / head pivots standing at PELY (t-standing-neck-side-stretch sandbox measure); the torso leans 2 deg forward (hips rot 2)
export const NECK = [0, 1.4033, 0.017], HEADP = [0, 1.5352, 0.0348], PITCH = 2;
export const PALM_OFF = 0.041;   // palm joint off the head surface (hand thickness; t-standing-neck-side-stretch r2 check)
// head surface contacts in the standing scene at rest: point p, outward normal n, finger direction f (tangent to the surface).
// Measured 2026-12-01 on the GLB (rays from the skull centre, normals averaged over 15 mm), then rotated 2 deg about +X and moved
// from the GLB head pivot onto HEADP.
// clavR / clavL (batch 2): shirt surface just below each collarbone, rigid with the chest; use with a zero head row.
export const CONTACT = {
  clavR: { p: [-0.0715, 1.3681, 0.1088], n: [-0.142, 0.533, 0.834], f: [-0.982, 0.03, -0.186] },
  clavL: { p: [0.0672, 1.3696, 0.1087], n: [0.113, 0.55, 0.828], f: [0.986, 0.04, -0.161] },
  forehead: { p: [0.0001, 1.6619, 0.1409], n: [0, 0.363, 0.932], f: [0.161, 0.92, -0.358] },
  sideR: { p: [-0.082, 1.652, 0.0482], n: [-0.991, 0.107, 0.08], f: [0.117, 0.985, 0.126] },
  sideL: { p: [0.0823, 1.6519, 0.0482], n: [0.991, 0.107, 0.079], f: [-0.116, 0.985, 0.126] },
  backL: { p: [0.0486, 1.651, -0.0352], n: [0.64, 0.166, -0.75], f: [-0.443, 0.878, -0.183] },
  backR: { p: [-0.0482, 1.651, -0.0351], n: [-0.637, 0.169, -0.752], f: [0.446, 0.877, -0.18] },
  backCR: { p: [-0.0263, 1.6675, -0.0426], n: [-0.316, 0.386, -0.867], f: [-0.944, -0.22, 0.246] },
  backCL: { p: [0.0265, 1.6675, -0.0426], n: [0.314, 0.39, -0.865], f: [0.945, -0.22, 0.244] },
};

// quaternions [x, y, z, w]
const D2R = Math.PI / 180;
const qAxis = (a, deg) => { const l = Math.hypot(...a), s = Math.sin(deg * D2R / 2); return [a[0] / l * s, a[1] / l * s, a[2] / l * s, Math.cos(deg * D2R / 2)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qRot = (q, v) => { const u = [q[0], q[1], q[2]], t = V.mul(V.cross(u, v), 2); return V.add(V.add(v, V.mul(t, q[3])), V.cross(u, t)); };
const qInv = q => [-q[0], -q[1], -q[2], q[3]];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const RP = qAxis(X, PITCH), RPi = qInv(RP), world = q => qMul(qMul(RP, q), RPi);
// v5r2-ext.js: qa(k) = Ry(rot k) Rz(lat k) Rx(flex k), neck k = 0.45, head k = 0.55, then the optional extra Rx per bone
const qa = (row, k) => qMul(qMul(qAxis(Y, row[2] * k), qAxis(Z, row[1] * k)), qAxis(X, row[0] * k));
// head motion row -> maps for points / directions rigid with the head (standing scene coordinates)
export function headXf(row) {
  const An = qMul(qa(row, 0.45), qAxis(X, row[3] ?? 0)), Ah = qMul(qa(row, 0.55), qAxis(X, row[4] ?? 0));
  const Rn = world(An), Rnh = world(qMul(An, Ah)), H = V.add(NECK, qRot(Rn, V.sub(HEADP, NECK)));
  return { H, pt: p => V.add(H, qRot(Rnh, V.sub(p, HEADP))), dir: d => qRot(Rnh, d) };
}
// palm resting on contact c of the head moved by row: palm joint target, finger direction, palm normal (into the head)
export function onHead(c, row) {
  const T = headXf(row), S = T.pt(c.p), n = T.dir(c.n);
  return { palm: V.add(S, V.mul(n, PALM_OFF)), f: T.dir(c.f), n: V.mul(n, -1), out: n };
}
// hanging arm (t-standing-neck-side-stretch), optionally lifted by dy (shrug) and opened by abd (deg)
export const hang = (s, abd = 6, dy = 0) => ({ w: V.add(armWrist(s, 2, abd, 0.481), [0, dy, 0]), f: armDir(s, 2, abd), n: [-sg(s), 0.04, 0] });
const lerp = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);

// One hand over the loop: hangs (hang(t)) except during its contact episodes. Episode e = { c: CONTACT, t: [t0, t1, t2, t3, t4, t5],
// pole, via?, off? }: t0..t1 the wrist rises from the hang through `via` (default: out to the side at head height, so the arm never
// sweeps through the body) to a waypoint 9 cm out from the contact, t1..t2 the palm settles on the head, hold to t3, t3..t4 lifts off
// to the waypoint, t4..t5 back through `via` to the hang. `off` = palm joint off the head surface for this contact (m; default
// PALM_OFF; calibrated per contact against the V5 hand-to-head gap of tools/neck-relief-r1/check.mjs). rowAt(t) = head motion row
// (the palm follows the head). Returns the build() hand descriptor: plant = wrist target, free = palm on the head, w = free weight.
const VIA = s => ({ w: [sg(s) * 0.34, 1.66, -0.02], f: V.norm([sg(s) * 0.3, 0.9, 0]), n: V.norm([-sg(s) * 0.2, 0, 1]) });
// between the hang and the head-height waypoint the arm stays nearly straight: the wrist swings up/down on the arm-length sphere
// about the shoulder (a lateral raise), instead of a straight chord that folds the elbow into the torso
const SWING = s => { const d = armDir(s, 2, 70); return { w: armWrist(s, 2, 70, 0.47), f: d, n: [0, -1, 0] }; };
const pathN = (P, k) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(k * n)), u = win(k * n - i, 0, 1), A = P[i], B = P[i + 1];
  return { w: lerp(A.w, B.w, u), f: V.norm(lerp(A.f, B.f, u)), n: V.norm(lerp(A.n, B.n, u)) }; };
// a wrist waypoint pulled toward the rest shoulder so it stays within REACH of it (the hub clamps unreachable wrists, and V5 then
// no longer matches the solved pose)
const REACH = 0.44;
const reach = (s, p) => { const S = REST.shoulder(s), d = V.sub(p, S), l = Math.hypot(...d); return l <= REACH ? p : V.add(S, V.mul(d, REACH / l)); };
// rising: hang A -> lateral swing -> side waypoint B -> extra (around the head) -> C next to the contact; lowering: the same in reverse.
// swing false (episode e.swing === false, batch 2): no lateral raise, for a hand that crosses in front of the body (B = e.via)
const path3 = (A, B, C, k, s, rising, extra = [], swing = true) => { const S = swing ? [SWING(s)] : [];
  return pathN(rising ? [A, ...S, B, ...extra, C] : [A, ...extra.slice().reverse(), B, ...S, C], k); };
export function handTrack(s, episodes, rowAt, hangAt = () => hang(s), poleHang = [sg(s) * 0.5, 1.2, -0.4]) {
  const place = (e, row) => { const o = onHead(e.c, row), d = (e.off ?? PALM_OFF) - PALM_OFF; return d ? { ...o, palm: V.add(o.palm, V.mul(o.out, d)) } : o; };
  const at = t => {
    for (const e of episodes) {
      const [t0, t1, t2, t3, t4, t5] = e.t; if (t < t0 || t >= t5) continue;
      const row = rowAt(t), o = place(e, row), wp = { w: V.add(o.palm, V.mul(o.out, 0.09)), f: o.f, n: o.n }, H = hangAt(t), M = e.via ?? VIA(s);
      // e.around: wrist waypoints rigid with the head (rest coords) between the side waypoint and the contact, so the hand goes
      // round the head instead of through it (a hand reaching to the far side of the back of the head)
      const HX = headXf(row), extra = (e.around ?? []).map(p => ({ w: reach(s, HX.pt(p)), f: wp.f, n: wp.n }));
      const pole = e.pole;
      const sw = e.swing !== false;
      if (t < t1) { const k = (t - t0) / (t1 - t0); return { w: 0, plant: path3(H, M, wp, k, s, true, extra, sw), o, pole: V.norm(lerp(poleHang, pole, win(t, t0, t1))) }; }
      if (t < t4) { const k = win(t, t1, t2) * (1 - win(t, t3, t4)); return { w: k, plant: wp, o, pole }; }
      const k = (t - t4) / (t5 - t4); return { w: 0, plant: path3(wp, M, H, k, s, false, extra, sw), o, pole: V.norm(lerp(pole, poleHang, win(t, t4, t5))) };
    }
    const H = hangAt(t); return { w: 0, plant: H, o: null, pole: poleHang };
  };
  const rest = place(episodes[0], [0, 0, 0]);   // free target while the weight is 0 (not drawn)
  return {
    w: t => +at(t).w.toFixed(4),
    plant: { mode: 'free', frame: 'world', wrist: t => r4(at(t).plant.w), finger: t => r4(at(t).plant.f), normal: t => r4(at(t).plant.n), poleUp: t => r4(at(t).pole) },
    free: { mode: 'free', frame: 'world', palmAt: t => r4((at(t).o ?? rest).palm), finger: t => r4((at(t).o ?? rest).f), normal: t => r4((at(t).o ?? rest).n), poleUp: t => r4(at(t).pole) },
  };
}
// shared body: standing tall, feet hip-width, knees straight (t-standing-neck-side-stretch)
export const standingBody = (hands, shoulders = {}) => ({
  pelvis: [0, PELY, 0.012],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  shoulders,
  hands,
  feet: {
    left: { mode: 'floor', at: [FX, 0.005], heading: 4, pole: [0.25, 0.6, 1] },
    right: { mode: 'floor', at: [-FX, 0.005], heading: -4, pole: [-0.25, 0.6, 1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
});
export const standingQa = { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [{ j: 'knee.left', min: 165 }, { j: 'knee.right', min: 165 }],
  allowContact: ['thighL|thighR', 'upperArmL|torso', 'upperArmR|torso'] };
export const STATUS = { version: 'r1', status: 'backlog-not-in-app', reviewed: false, releaseEligible: false };
