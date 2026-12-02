// vid-d-baby-freeze-cross Breaking crossed-knee baby freeze（右侧着地，右手主撑，右膝搭在左手支撑肘外后侧）(video clip library r7,
// 2026-12-02; tools/vid-library-r7). A STATIC still for the video library (not a training action, not in any App / pack); one pose held for
// the whole 1 s loop, rendered from two cameras (q34 / side). Third version after drill-anim/specs/vid-d-baby-freeze.js (tucked) and
// vid-d-baby-freeze-open.js (open legs); both unchanged. 开哥 2026-12-02: "如果是腿放在肘部的话 那么好看一点的freeze是 右手主支撑的话 就是
// 右腿膝盖放在左手的支撑肘部".
//   Right arm / head / right hand / trunk: IDENTICAL knobs to vid-d-baby-freeze(-open) (ROLL 55, P, PITCH, FLEX, LAT, ELB, RH, HEAD ...):
//   right elbow driven into the right flank, right temple on the floor, both palms flat, wrists ~90 deg extended.
//   Left arm (changed, the nearest fit): with the v2 left arm the right hip is 516 mm from the left elbow joint, the thigh is 410 mm and the
//   knee / elbow skin needs ~66 mm, so the knee cannot reach (40 mm short). The left wrist moves 40 mm toward the hips and 20 mm back
//   (LH) and the left elbow swings 15 deg about the shoulder-wrist line toward the hips (LPOLE: the elbow tip points at the right knee, the
//   forearm stays 2.9 deg off vertical); left fingers turned 17 deg with it (FIN_L) so the forearm twist stays near zero.
//   Right (lower) leg: hip flexed ~131 deg (thigh across the belly toward the left arm), knee 60 deg included, the front-inner knee
//   resting on the back / outside of the LEFT elbow (knee joint 66.5 mm from the elbow joint, skin contact ~0 mm).
//   Left (upper) leg: rests on nothing; default = knee bent, thigh laid parallel above the right one, shank stacked over the right shank
//   (compact). drill-anim/specs/vid-d-baby-freeze-cross-alt.js = the same with the left leg extended up / back (open).
// Maths / switches as vid-d-baby-freeze (the header there): engine body() copy, no in-page solver, alignBendPlanes, v5.scapulaShift
// off, v5.groundShadow off, v5r2 head / fingers. Knobs solved offline by tools/vid-library-r7/design-cross.py. See
// tools/vid-library-r7/SELFCHECK-R7-CROSS.md. Probe hook: globalThis.__bfVariants (sandbox probes only; unset = this file's BF).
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
  // trunk / right arm / head: as vid-d-baby-freeze (see the comments there)
  ROLL: 55, PITCH: 22.713, FLEX: 21.491, LAT: 20.509,
  P: [-0.0014, 0.4829, -0.1877],            // pelvis joint (world)
  ELB: [-0.151, 1.05, 0.16],                // right elbow joint target, pelvis rest frame (front-side of the right flank)
  RH: [0.03, -0.15],                        // right wrist on the floor (x, z), unchanged
  LH: [-0.22, 0.08],                        // left wrist on the floor: v2 [-0.26, 0.10] moved 40 mm toward the hips, 20 mm back (knee reach)
  WY: [0.029, 0.029],                       // wrist height (left, right)
  FIN_R: [-0.6428, -0.766], FIN_L: [-0.682, 0.7313],  // fingers: right as v2; left turned 17 deg further out with the elbow swing
  LPOLE: [0.6674, 0.6118, 0.4246],          // left elbow pole (world offset from the left shoulder): v2 pole swung 15 deg about the
                                            // shoulder-wrist line, so the elbow tip points back at the right knee
  // legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation (- = external)] deg (spec parameterisation;
  // anatomical values in SELFCHECK-R7-CROSS.md): right knee on the left elbow (solved: knee joint 66.5 mm from the left elbow joint,
  // on its back / outside); left leg parallel above the right one, not touching it
  LEG_R: [136.2, 120, -27.79, 0], LEG_L: [140, 115, 52, 0],
  PF: 40,                                   // foot plantar flexion vs the shin, deg (toes pointed)
  HEAD: [-5.0766, -38.0414, -1.0672],       // v5r2 head, as vid-d-baby-freeze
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
const fnLeaves = (node, get) => typeof node === 'number' ? (t => get(t)) : Array.isArray(node) ? node.map((x, i) => typeof x === 'string' ? x : fnLeaves(x, t => get(t)[i]))
  : (node && typeof node === 'object') ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, typeof v === 'string' ? v : fnLeaves(v, t => get(t)[k])])) : node;
// makeSpec(K, meta): the spec object for knob set K (default export = BF; the -alt spec imports this with its own leg knobs)
export function makeSpec(K0, meta) {
  const KAt = t => VARS ? { ...K0, ...VARS[Math.min(VARS.length - 1, Math.round(t * 30))] } : K0;
  const memo = new Map(), descAt = t => { const k = Math.round(t * 30); if (!memo.has(k)) memo.set(k, makePose(KAt(t)).desc); return memo.get(k); };
  const P = build(DUR, VARS ? fnLeaves(makePose(K0).desc, descAt) : makePose(K0).desc, { hold: () => 0 });
  return {
    ...meta,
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
    qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: ['torso|thighR', 'torso|thighL', 'torso|upperArmR', 'torso|forearmR', 'thighR|upperArmL', 'thighL|thighR'] },
    vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
  };
}

export default makeSpec(BF, { id: 'vid-d-baby-freeze-cross', name: 'Breaking 定格：crossed-knee baby freeze（右侧着地，右膝搭左肘，左腿屈膝叠放）', nameEn: 'Breaking freeze: crossed-knee baby freeze (right side down, right knee on the left elbow, left leg bent and stacked)' });
