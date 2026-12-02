// vid-d-baby-freeze-open Breaking open baby freeze（右侧着地，开放式：两腿都不搁在肘上）(video clip library r7, 2026-12-02;
// tools/vid-library-r7). A STATIC still for the video library (not a training action, not in any App / pack); one pose held for the
// whole 1 s loop, rendered from two cameras (q34 / side) with the same spec. Second version of drill-anim/specs/vid-d-baby-freeze.js
// (that file is unchanged): 开哥 2026-12-02 kept its upper body (right elbow in the right flank, both palms flat, right temple on the
// floor) and asked for an open, readable leg shape for explainer videos instead of the tucked / stacked legs. References: thebreaks.org
// "Open Baby: baby with neither leg resting on the elbow"; German breakdance cards "lower leg stretched forward, upper knee pulled up";
// udansa "one leg bent with the knee up, the other bent loosely underneath".
//   Upper body / head / hands / elbow: IDENTICAL knobs to vid-d-baby-freeze (ROLL 55, P, PITCH, FLEX, LAT, ELB, RH, LH, HEAD ...).
//   Legs (the only change): lower (right) leg reaching forward-down nearly straight with the toes pointed; upper (left) leg bent about
//   90 deg at the knee, the thigh lifted up / back (hip abducted, slightly extended) so the hip is open and the two legs read as a clear
//   "V" from the side camera; both feet off the floor, neither leg touches the right arm. See tools/vid-library-r7/SELFCHECK-R7-OPEN.md.
// Maths / switches as vid-d-baby-freeze (the header there): engine body() copy, no in-page solver, alignBendPlanes, v5.scapulaShift
// off, v5.groundShadow off, v5r2 head / fingers. Probe hook: globalThis.__bfVariants (sandbox probes only; unset = this file's BF).
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';

export const DUR = 1;
// ---- hub rest joints / lengths (E.R / E.L, training-human-v3 armfix rig, sandbox 2026-12-02)
const R = {
  pelvis: [0, 0.96332867, 0.0082285], waist: [0, 1.08534518, 0.00450109],
  leftShoulder: [0.1879072, 1.37005047, -0.0041962], rightShoulder: [-0.1879072, 1.37005027, -0.0041962],
  leftHip: [0.081543, 0.91573807, 0.0036963], rightHip: [-0.081543, 0.91573807, 0.0036963],
};
const UA = 0.25678053, FA = 0.22804645, TH = 0.40974002, SH = 0.41677254;
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));

// ---- knobs
export const BF = /*KNOBS*/{
  // trunk: prone rolled 55 deg right side down (the chest faces the floor-left, so the right forearm can fold down-forward to the
  // floor with ~45 deg of shoulder outward rotation; a fully side-lying 70-90 deg roll needs ~90 deg), head end tipped 22.7 deg down,
  // waist flexion 21.5 deg + right side bend 20.5 deg (curls the right flank onto the elbow: the V5 upper arm, 0.257 m, cannot
  // reach the hip joint level from the shoulder, so the elbow lands on the front of the flank just above the iliac crest)
  ROLL: 55, PITCH: 22.713, FLEX: 21.491, LAT: 20.509,
  P: [-0.0014, 0.4829, -0.1877],            // pelvis joint (world); P / PITCH / FLEX / LAT / HEAD solved by tools/vid-library-r7/design.py
  ELB: [-0.151, 1.05, 0.16],                // right elbow joint target, pelvis rest frame (front-side of the right flank)
  RH: [0.03, -0.15], LH: [-0.26, 0.10],     // wrist points on the floor (x, z); the right wrist 3 cm behind the elbow (forearm ~7 deg)
  WY: [0.029, 0.029],                       // wrist height (left, right): hub floor-hand wrist (0.031) 2 mm lower, as the v11 WGS planted hand
  FIN_R: [-0.6428, -0.766], FIN_L: [-0.866, 0.5],  // fingers: right 50 deg, left 30 deg turned out from straight ahead (-X): near-zero forearm twist
  LPOLE: [0.05, 0.4, 0.08],                 // left elbow pole offset from the left shoulder (world): elbow up over the wrist
  // legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation (- = external)] deg: lower right leg reaching
  // forward-down nearly straight (knee 165 deg); upper left leg knee 90 deg, thigh lifted up / back (10 deg extension, 45 abduction),
  // 55 deg external rotation turns its knee-bend plane toward the side camera (shank across above the lower leg)
  LEG_R: [50, 15, -20], LEG_L: [-10, 90, -45, -55],
  PF: 40,                                   // foot plantar flexion vs the shin, deg (toes pointed)
  HEAD: [-5.0766, -38.0414, -1.0672],       // v5r2 head [flex, lat (- = left ear down: lifts the crown so the right temple meets the floor), rot]
}/*KNOBS*/;

// ---- the pose for a knob set K (pure; the default export uses BF; tools/vid-library-r7 probes call it per frame with variants)
export function makePose(K) {
  const B0 = { x: [0, 0, 1], y: [-1, 0, 0], z: [0, -1, 0] };   // prone, head -X (rest +X left, +Y up, +Z front -> world)
  const f = v => rot(rot(v, [1, 0, 0], -K.ROLL), [0, 0, 1], K.PITCH);
  const AX = { left: f(B0.x), up: f(B0.y), front: f(B0.z) };
  const toW = v => add(add(mul(AX.left, v[0]), mul(AX.up, v[1])), mul(AX.front, v[2]));
  const low = src => add(K.P, toW(sub(src, R.pelvis)));
  const W0 = low(R.waist);
  const qW = v => rot(rot(v, AX.left, K.FLEX), AX.front, K.LAT);
  const up = src => add(W0, qW(toW(sub(src, R.waist))));
  const G = { RS: up(R.rightShoulder), LS: up(R.leftShoulder), E: low(K.ELB), RHIP: low(R.rightHip), LHIP: low(R.leftHip), AX };
  // legs (rest frame): flex = hip flexion, knee = knee flexion, ad = adduction (+ = toward the other leg) about the rest front axis,
  // hr = hip rotation about the thigh axis (deg; + = internal, - = external; swings the shank / knee-bend plane about the thigh)
  const legRest = (s, [flex, knee, ad, hr = 0]) => { const sg = s === 'left' ? 1 : -1, H = s === 'left' ? R.leftHip : R.rightHip, fl = flex * Math.PI / 180, g = (flex - knee) * Math.PI / 180;
    let Kn = add(H, mul([0, -Math.cos(fl), Math.sin(fl)], TH)), A = add(Kn, mul([0, -Math.cos(g), Math.sin(g)], SH));
    const tAx = sub(Kn, H); if (hr) A = add(Kn, rot(sub(A, Kn), tAx, sg * hr));
    const d = -sg * ad; Kn = add(H, rot(sub(Kn, H), [0, 0, 1], d)); A = add(H, rot(sub(A, H), [0, 0, 1], d));
    const pole = add(Kn, mul(nrm(sub(Kn, mul(add(H, A), 0.5))), 0.3));
    return { knee: r4(Kn), ankle: r4(A), pole: r4(pole), g: flex - knee, tAx: toW(tAx), hr: sg * hr, d }; };
  // foot = the rest foot carried by the same leg rotations (sagittal pointing about the body's left axis, then hip rotation about the
  // thigh axis, then adduction about the body's front axis; world axes, applied in this order)
  const foot = L => ({ mode: 'free', frame: 'hips', ankle: L.ankle,
    rot: [[r4(AX.left), +(K.PF - L.g).toFixed(3)], [r4(nrm(L.tAx)), L.hr], [r4(AX.front), L.d]], poleLow: L.pole });   // fixed 3-entry list (probe tracks keep one shape)
  const rpole = r4(add(G.E, mul(nrm(sub(G.E, mul(add(G.RS, [K.RH[0], K.WY[1], K.RH[1]]), 0.5))), 0.25)));
  const desc = {
    pelvis: r4(K.P),
    hips: { up: r4(AX.up), front: r4(AX.front) },
    chest: { waist: [[r4(AX.left), K.FLEX], [r4(AX.front), K.LAT]] },
    hands: {
      right: { mode: 'free', frame: 'world', relax: 0, wrist: [K.RH[0], K.WY[1], K.RH[1]], finger: r4(nrm([K.FIN_R[0], 0, K.FIN_R[1]])), normal: [0, -1, 0], pole: rpole },
      left: { mode: 'free', frame: 'world', relax: 0, wrist: [K.LH[0], K.WY[0], K.LH[1]], finger: r4(nrm([K.FIN_L[0], 0, K.FIN_L[1]])), normal: [0, -1, 0], pole: r4(add(G.LS, K.LPOLE)) },
    },
    feet: { right: foot(legRest('right', K.LEG_R)), left: foot(legRest('left', K.LEG_L)) },
    constraints: [],
    solve: { vars: [] },
  };
  return { desc, G };
}
export const geo = (K = BF) => makePose(K).G;
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand (fingers spread)
// probes (tools/vid-library-r7): globalThis.__bfVariants = [knob overrides per frame] turns every pose value into a per-frame track
const VARS = globalThis.__bfVariants || null;
const KAt = t => VARS ? { ...BF, ...VARS[Math.min(VARS.length - 1, Math.round(t * 30))] } : BF;
const fnLeaves = (node, get) => typeof node === 'number' ? (t => get(t)) : Array.isArray(node) ? node.map((x, i) => typeof x === 'string' ? x : fnLeaves(x, t => get(t)[i]))
  : (node && typeof node === 'object') ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, typeof v === 'string' ? v : fnLeaves(v, t => get(t)[k])])) : node;
const memo = new Map(), descAt = t => { const k = Math.round(t * 30); if (!memo.has(k)) memo.set(k, makePose(KAt(t)).desc); return memo.get(k); };
const P = build(DUR, VARS ? fnLeaves(makePose(BF).desc, descAt) : makePose(BF).desc, { hold: () => 0 });

export default {
  id: 'vid-d-baby-freeze-open', name: 'Breaking 定格：open baby freeze（右侧着地，开放式）', nameEn: 'Breaking freeze: open baby freeze (right side down)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: false, groundShadow: false },
  v5r2: { fps: 30, head: perFrame(DUR, t => KAt(t).HEAD), hands: { left: perFrame(DUR, () => SPREAD), right: perFrame(DUR, () => SPREAD) } },
  highlight: { groups: ['deltoids'], side: 'right', pulseAt: [], pulseBase: 0.3 },
  camera: { dir: [-0.62, 0.38, 0.69], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 0 },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: ['torso|thighR', 'torso|thighL', 'torso|upperArmR', 'torso|forearmR'] },
  vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
};
