// h-chair-seated-db-concentration-curl 椅坐哑铃集中弯举 (Chair-Seated Dumbbell Concentration Curl) · fitness-b18 (2026-12-04, sandbox draft, Hark).
// Seated on the front part of the chair (chair-seated base of b15 h-chair-seated-hinge-reach, file unchanged, same chair and pelvis rule),
// feet wide and flat with toes out 22 deg, hinged forward at the hips (42 deg) with the upper back following (14 deg), neck in line with
// the back. The right upper arm hangs straight down from the shoulder and the back of the arm just above the elbow rests on the inner
// right thigh (elbow point E fixed in the world, |shoulder - E| = upper arm). Only the forearm moves: it curls about the elbow hinge from
// almost straight (elbow 174 deg) up toward the front of the shoulder (elbow ~55 deg) and lowers again; the upper arm stays on the thigh.
// Supinated grip, thumb to the outside (same hand frame rule as h-db-curl), hub fist with the dumbbell rigid in it (library dumbbell
// grasp, as h-db-lying-triceps-extension b8). The left hand rests open on the left thigh just above the knee.
// Facing +Z, head +Y, body left = +X. Loop 8 s, two reps: 0.4 rest / 1.3 curl / 0.5 top / 1.6 lower / 0.2 rest.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
import { UA, FA, DEG } from '../lib/ss-geo.mjs';
import { gripPose, gripAttach, G as GRIP } from '../lib/grip.mjs';
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const FIST = 0.099;
const dbGrip = (side, E, f, a) => { f = nrm(f); a = nrm(sub(a, mul(f, dot(a, f)))); return gripPose(side, add(E, mul(f, FA + FIST)), a, mul(cross(f, a), -sg(side))); };
const DB = side => { const A = gripAttach(side); return { offset: r4(A.offset.map((x, i) => x + 0.022 * GRIP[side].a[i])), rot: A.rot }; };
const DUR = 8, LEAN = 42, BEND = 14, TH0 = 3, TH1 = 125;
const HY = -0.048, HZ = -0.005, rad = LEAN * Math.PI / 180;
const pel = r4([0, 0.52 - 0.0034 - (HY * Math.cos(rad) - HZ * Math.sin(rad) - HY), 0.02 - (HY * Math.sin(rad) + HZ * Math.cos(rad) - HZ)]);
// world points of this set-up (probe of the solved pose): right shoulder, right hip and knee
const SR = [-0.1879, 0.7605, 0.3608], HIPR = [-0.0815, 0.4686, 0.0156], KNR = [-0.2439, 0.4999, 0.3905], KNL = [0.2439, 0.4999, 0.3905];
// elbow point E on the inner right thigh: contact point E0 on the thigh line at U, OFF toward the midline; E is put on the
// shoulder->E0 ray at exactly the upper-arm length, so the hanging upper arm reaches it (|SR - E| = UA). OFF eases from OFFK[0] (arm
// almost straight: forearm and elbow lie along the inner thigh) to OFFK[2] (top of the curl) so the back of the arm keeps touching the
// thigh without sinking in (upper-arm / forearm vs thigh surface gap probe, see README).
const U = 0.78, OFFK = [0.1142, 0.1058, 0.1049];   // OFF at curl 0 / 0.5 / 1 (piecewise linear)
const offAt = k => k < 0.5 ? OFFK[0] + (OFFK[1] - OFFK[0]) * k * 2 : OFFK[1] + (OFFK[2] - OFFK[1]) * (k - 0.5) * 2;
const td = nrm(sub(KNR, HIPR)), med = nrm([td[2], 0, -td[0]]);
const rep = s => [[s, 0], [s + 0.4, 0], [s + 1.7, 1], [s + 2.2, 1], [s + 3.8, 0]];
const q = keys([...rep(0), ...rep(4)], DUR);
const geo = t => { const k = q(t), E0 = add(add(HIPR, mul(sub(KNR, HIPR), U)), mul(med, offAt(k)));
  const E = add(SR, mul(nrm(sub(E0, SR)), UA - 0.0008)), u = nrm(sub(E, SR)), w0 = [0.3, 0, 1], w = nrm(sub(w0, mul(u, dot(w0, u))));
  const n = nrm(cross(u, w)), th = (TH0 + (TH1 - TH0) * k) * DEG;   // n: elbow hinge axis (outside of the right arm)
  return { E, n, f: add(mul(u, Math.cos(th)), mul(w, Math.sin(th))) }; };
const g = t => { const G = geo(t); return dbGrip('right', G.E, G.f, G.n); };
const handR = { mode: 'free', frame: 'world', relax: 0, wrist: t => g(t).wrist, finger: t => g(t).finger, normal: t => g(t).normal,
  pole: t => { const G = geo(t), W = add(G.E, mul(G.f, FA)); return r4(add(G.E, mul(nrm(sub(G.E, mul(add(SR, W), 0.5))), 0.3))); } };
const handL = { mode: 'free', frame: 'world', palmAt: r4(add(KNL, [-0.01, 0.029, 0.06])), finger: r4(nrm([0.15, -0.25, 1])), normal: [0, -1, 0], pole: [0.75, 0.85, 0.2] };
const P = build(DUR, {
  pelvis: pel, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], LEAN]] },
  chest: { waist: [[[1, 0, 0], BEND]] },
  hands: { left: handL, right: handR },
  feet: { left: { mode: 'floor', at: [0.27, 0.40], heading: 22, pitch: 0, pole: [0.5, 0.7, 1] }, right: { mode: 'floor', at: [-0.27, 0.40], heading: -22, pitch: 0, pole: [-0.5, 0.7, 1] } },
  constraints: [], solve: { vars: [], reg: {} },
}, { curl: q });
export default {
  id: 'h-chair-seated-db-concentration-curl', name: '椅坐哑铃集中弯举', nameEn: 'Chair-Seated Dumbbell Concentration Curl',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['biceps'], side: 'right', pulseTrack: 'curl', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.25, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'rightElbow'], pad: 0.14, k: 0.9, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 2.0,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 },
    { type: 'gripHand', side: 'right' },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'rightHand', ...DB('right') },
    { type: 'dumbbell', length: 0.30, plate: 0.045, attach: 'leftHand', ...DB('left') }],   // left source dumbbell only satisfies the two-hand grasp installer; hidden by the recipe (fixedDumbbellsHidden), as h-db-windmill
  v5: { hubGraspHands: ['right'] },
  keyFrames: [0.2, 1.05, 1.95, 3.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: ['upperArmR|thighR', 'handL|thighL'] },
};
