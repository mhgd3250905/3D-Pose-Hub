// h-prone-scorpion 俯卧蝎子摆腿 (prone scorpion, bodyweight mobility) · fitness-b2 extra (Hark, 2026-12-04, branch qua/fitness-b2-hark).
// Lying face down, arms out in a T with the palms flat on the mat. Bend one knee to about 90 deg and lift that leg; leading with
// the heel, swing it up and over the body so the foot comes down on the mat on the other side, hold 1 s, then retrace the path
// back to lying flat; alternate legs. Both shoulders stay pressed to the mat the whole time. Tempo 2-1-2 + 0.5 s flat per side:
// rep 1 = right leg (0-5.5 s), rep 2 = left leg (5.5-11 s).
// Closed form, no in-page solver: base = t-prone-t-w prone body (drill-anim/lib/neck-relief-floor-r1.mjs proneBody pelvis / hips /
// waist / feet). The pelvis rolls (moving-leg side up) by ROLL*u about the body's long axis through the posed waist point and is
// lifted LIFT*u so the down-side hip stays on the mat; the chest takes the opposite roll at the waist (it stays flat) and pitches
// down PITCH*u so both shoulders stay on the mat while the lower ribs come up a little. The moving leg is built from two world
// directions from its hip, thigh dK and shin dS (knee angle = the angle between them), slerped through three keys: flat on the mat,
// heel up (knee 90, shin vertical), and landed (thigh back across over the other leg, shin down to the mat on the far side); the
// ankle (hip + TH dK + SH dS) is a free world foot and the knee pole is placed on the knee's own side of the hip-ankle line, so the
// leg IK lands the knee exactly on hip + TH dK. Feet orientation from the shin and the knee-front direction (footRot below). Arms:
// floor hands (T). drill-anim/specs/_fb3h-body.mjs mirrors the engine body() maths.
// Frame: head +X, face down (-Y), body left -Z, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, len, dot, cross, lerp, ez, bodyX, slerpV, qToAxisDeg, rotV } from './_fb3h-body.mjs';

const DUR = 11, REP = 5.5;
// u: 0 flat, 1 landed; per side: flat 0-0.25, over 0.25-2.25 (2 s), hold to 3.25, back to 5.25, flat to 5.5
const uRep = x => x < 0.25 ? 0 : x < 2.25 ? ez((x - 0.25) / 2) : x < 3.25 ? 1 : x < 5.25 ? 1 - ez((x - 3.25) / 2) : 0;
export const phase = t => { const x = ((t % DUR) + DUR) % DUR; return x < REP ? { side: 'right', u: uRep(x) } : { side: 'left', u: uRep(x - REP) }; };
export const CAL = { ROLL: 55, LIFT: 0.032, PITCH: 9, NECK0: 15, NECKC: 1.8, HEELUP: 0.42, PF0: 88, PF1: 100, TOEY: -0.25,
  // landed leg directions (for the right leg; the left leg is the z mirror)
  DK1: [-0.75, 0.26, -0.60], DS1: [0.35, -0.49, -0.75], DKM: [-0.97, 0.18, 0.05], HX: -0.06, HZ: 0.645 };
const P0 = [-0.45, 0.141, 0], BASE = { up: [1, 0, 0], front: [0, -1, 0] }, WAIST0 = 6;
const W0 = bodyX(P0, { ...BASE, rot: [] }, [[[0, 0, 1], WAIST0]]).W;
// g = +1 when the right leg moves (roll right side up = rotation about +X by -ROLL)
function trunk(side, u) {
  const g = side === 'right' ? 1 : -1, rho = CAL.ROLL * u, lift = CAL.LIFT * u, pitch = CAL.PITCH * u;
  const P = add(add(W0, rotV(sub(P0, W0), [1, 0, 0], -g * rho)), [0, lift, 0]);
  const hips = { ...BASE, rot: [[[1, 0, 0], -g * rho]] };
  const waist = [[[1, 0, 0], g * rho], [[0, 0, 1], WAIST0 - pitch]];
  return { g, rho, P, hips, waist, X: bodyX(P, hips, waist) };
}
// rest (flat) ankles: proneBody hips-frame ankles [+-0.083, 0.093, 0.108] at u = 0
const X00 = bodyX(P0, { ...BASE, rot: [] }, [[[0, 0, 1], WAIST0]]);
const A00 = s => X00.low([sg(s) * 0.083, 0.093, 0.108]);
const mz = (v, g) => [v[0], v[1], g * v[2]];
// moving-leg directions at progress u (keys: 0 flat, 0.4 heel up, 1 landed)
function legDirs(s, u, T) {
  const g = T.g, H = T.X.hip(s), d0 = nrm(sub(A00(s), X00.hip(s)));
  const dKm = nrm(mz(CAL.DKM, g)), dSm = [0, 1, 0], dK1 = nrm(mz(CAL.DK1, g)), dS1 = nrm(mz(CAL.DS1, g));
  const a = Math.min(1, u / CAL.HEELUP), b = Math.max(0, (u - CAL.HEELUP) / (1 - CAL.HEELUP));
  let dK, dS;
  if (u <= CAL.HEELUP) { dK = slerpV(d0, dKm, a); dS = slerpV(d0, dSm, a); }
  else { dK = slerpV(dKm, dK1, b); dS = slerpV(dSm, dS1, b); }
  return { H, dK, dS };
}
// foot rotation from the shin (ankle -> knee = foot 'up' at a neutral ankle) and the knee-front direction, plantarflexed pf deg
function footRot(K, A, kf, pf) {
  const u = nrm(sub(K, A)); let f = nrm(sub(kf, mul(u, dot(kf, u))));
  const r = pf * Math.PI / 180, f2 = nrm(sub(mul(f, Math.cos(r)), mul(u, Math.sin(r)))), up2 = nrm(add(mul(u, Math.cos(r)), mul(f, Math.sin(r))));
  const x2 = cross(up2, f2);                                     // rest axes X, Y, Z -> x2, up2, f2
  const m = [[x2[0], up2[0], f2[0]], [x2[1], up2[1], f2[1]], [x2[2], up2[2], f2[2]]], tr = m[0][0] + m[1][1] + m[2][2];
  let q; if (tr > 0) { const S = Math.sqrt(tr + 1) * 2; q = [(m[2][1] - m[1][2]) / S, (m[0][2] - m[2][0]) / S, (m[1][0] - m[0][1]) / S, 0.25 * S]; }
  else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const S = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [0.25 * S, (m[0][1] + m[1][0]) / S, (m[0][2] + m[2][0]) / S, (m[2][1] - m[1][2]) / S]; }
  else if (m[1][1] > m[2][2]) { const S = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][1] + m[1][0]) / S, 0.25 * S, (m[1][2] + m[2][1]) / S, (m[0][2] - m[2][0]) / S]; }
  else { const S = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[0][2] + m[2][0]) / S, (m[1][2] + m[2][1]) / S, 0.25 * S, (m[1][0] - m[0][1]) / S]; }
  const [ax, deg] = qToAxisDeg(q); return [[ax.map(x => +x.toFixed(5)), +deg.toFixed(3)]];
}
const kneeFront = (H, K, A, dflt) => { const v = add(nrm(sub(K, H)), nrm(sub(K, A))); return len(v) < 0.08 ? dflt : nrm(add(v, mul(dflt, 0.02))); };
function legAt(t, s) {
  const ph = phase(t), T = trunk(ph.side, ph.u);
  if (s === ph.side && ph.u > 0) {
    const { H, dK, dS } = legDirs(s, ph.u, T), K = add(H, mul(dK, TH)), A = add(K, mul(dS, SH));
    const mid = mul(add(H, A), 0.5), kf = kneeFront(H, K, A, [0, -1, 0]);
    // landing foot: plantarflexion solved so the toes point TOEY downward (toes / ball of the foot on the mat, not stabbing into it)
    const toeY = pf => { const uu = nrm(sub(K, A)), f = nrm(sub(kf, mul(uu, dot(kf, uu)))), r = pf * Math.PI / 180; return nrm(sub(mul(f, Math.cos(r)), mul(uu, Math.sin(r))))[1]; };
    let best = CAL.PF0, bd = 9; for (let pf = 0; pf <= 150; pf += 0.5) { const d = Math.abs(toeY(pf) - CAL.TOEY); if (d < bd) { bd = d; best = pf; } }
    const w = ez((ph.u - 0.55) / 0.45), pf = lerp(CAL.PF0 + (CAL.PF1 - CAL.PF0) * Math.min(1, ph.u * 1.5), best, w);
    return { A, pole: add(K, mul(nrm(sub(K, mid)).map((x, i) => x || kf[i]), 0.4)), rot: footRot(K, A, kf, pf) };
  }
  // resting leg: ankle stays where it lies, knee faces the mat
  const A = A00(s), H = T.X.hip(s), K = add(H, mul(nrm(sub(A, H)), TH));
  return { A, pole: add(K, [0, -0.5, 0]), rot: footRot(add(K, [0, -0.001, 0]), A, [0, -1, 0], CAL.PF0) };
}
const floorHand = z => ({ mode: 'floor', at: [CAL.HX, z], finger: [0, Math.sign(z)], poleUp: [0, 1, 0] });
const P = build(DUR, {
  pelvis: t => { const p = phase(t); return r4(trunk(p.side, p.u).P); },
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[1, 0, 0], t => { const p = phase(t); return +(-(p.side === 'right' ? 1 : -1) * CAL.ROLL * p.u).toFixed(4); }]] },
  chest: { waist: [[[1, 0, 0], t => { const p = phase(t); return +((p.side === 'right' ? 1 : -1) * CAL.ROLL * p.u).toFixed(4); }], [[0, 0, 1], t => +(WAIST0 - CAL.PITCH * phase(t).u).toFixed(4)]] },
  hands: { right: floorHand(CAL.HZ), left: floorHand(-CAL.HZ) },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: t => r4(legAt(t, s).A),
    rot: [[t => legAt(t, s).rot[0][0], t => legAt(t, s).rot[0][1]]], pole: t => r4(legAt(t, s).pole) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { over: t => phase(t).u });
export default {
  id: 'h-prone-scorpion', name: '俯卧蝎子摆腿', nameEn: 'Prone Scorpion',
  sourceBatch: 'fitness-b2',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // head: forehead just above the mat (h-prone-neck-extension NECK0); the chest pitch would lower it, so the neck flexes less
  v5r2: { fps: 30, head: perFrame(DUR, t => [0, 0, 0, +(CAL.NECK0 - CAL.NECKC * CAL.PITCH * phase(t).u).toFixed(2), 0]) },
  highlight: { groups: ['obliques', 'glute-max', 'hip-flexors'], side: 'both', pulseTrack: 'over', pulseBase: 0.3 },
  camera: { dir: [-0.75, 0.75, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 1.0, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.45, 0, 0], size: [1.83, 1.4, 0.006] }],
  keyFrames: [0.1, 1.2, 2.8, 8.3],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [], allowContact: ['thighL|thighR', 'shinL|shinR', 'upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
