// vid-d-baby-freeze Breaking baby freeze（右侧着地）(video clip library r7, 2026-12-02; tools/vid-library-r7). A STATIC still for the
// video library, not a training action and not in any App / pack. One pose held for the whole (1 s) loop; rendered from two cameras
// (q34 / side) with the same spec.
//   Right side down: both palms flat on the floor about shoulder width apart, fingers spread, wrists ~90 deg extended; the right elbow
//   pushed into the right flank / front of the right hip (the fulcrum, forearm ~vertical under it); the right side of the forehead /
//   right temple resting on the floor; both feet off the floor, the lower (right) leg tucked with the knee bent, the upper (left) leg
//   bent and stacked on top of it. Weight over the hands + head.
// Frame: head toward -X, the body's right side down, floor y = 0 (no mat).
// How it is built: every value is computed HERE (node side) from a few knobs (BF below) with a copy of the hub engine's rigid-body maths
// (drill-anim/page/engine.js body(): pelvis basis, waist rotation in world axes about the posed waist point; hub rest joints / bone
// lengths of the training-human-v3 armfix rig as loaded by the vid recipes, measured in the sandbox 2026-12-02), so no in-page solver
// runs (solve.vars = []); P / PITCH / FLEX / LAT / HEAD come from tools/vid-library-r7/design.py (same maths + the V5 head shape):
//   - pelvis basis = prone (up -X, front -Y) rolled ROLL deg right side down about the long axis, then the head end tipped PITCH deg down;
//     trunk = waist flexion FLEX about the body's left axis + right side bend LAT about its front axis;
//   - right arm: the elbow IK pole is just beyond the elbow target ELB (a pelvis-frame point just outside the right flank skin), and
//     the body is solved so |shoulder - ELB| = upper-arm length and ELB is a forearm length above the right wrist, so the two-bone
//     solve puts the elbow there (V5 elbow skin 1.5 mm from / 1.2 mm into the flank skin);
//   - hands: free WORLD hands = the hub floor-hand pose (palm flat, normal straight down) with the wrist 2 mm lower (as the v11 WGS
//     planted hand), fingers turned out (FIN_*) so the forearm needs little twist; V5 fingers spread (v5r2 hands);
//   - feet: free hips-frame feet from hip / knee flexion (own copy of the sagittal leg maths with this rig's lengths) + adduction, the
//     left (upper) leg lying on the right one; head: v5r2 neck / head rotation (lateral flexion toward the LEFT, -38 deg, lifts the crown
//     so the right temple / forehead corner is the head's lowest point on the floor).
// Per-action switches only (no shared code changed): alignBendPlanes (elbows / knees posed as pure hinges: no elbow twist),
// v5.scapulaShift off, v5.groundShadow off (transparent still), v5r2 head / fingers (tools/flare2-moves-r3/v5/v5r2-ext.js).
// Probe hook: globalThis.__bfVariants (tools/vid-library-r7 sandbox probes only; unset = this file's BF pose).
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
  LEG_R: [100, 125, -5], LEG_L: [125, 125, 5], // hip flexion, knee flexion, hip adduction (+ = toward the other leg) deg
  PF: 25,                                   // foot plantar flexion vs the shin, deg (toes pointed)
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
  // legs (rest frame): flex = hip flexion, knee = knee flexion, ad = adduction (+ = toward the other leg) about the rest front axis
  const legRest = (s, [flex, knee, ad]) => { const sg = s === 'left' ? 1 : -1, H = s === 'left' ? R.leftHip : R.rightHip, fl = flex * Math.PI / 180, g = (flex - knee) * Math.PI / 180;
    let Kn = add(H, mul([0, -Math.cos(fl), Math.sin(fl)], TH)), A = add(Kn, mul([0, -Math.cos(g), Math.sin(g)], SH));
    const d = -sg * ad; Kn = add(H, rot(sub(Kn, H), [0, 0, 1], d)); A = add(H, rot(sub(A, H), [0, 0, 1], d));
    const pole = add(Kn, mul(nrm(sub(Kn, mul(add(H, A), 0.5))), 0.3));
    return { knee: r4(Kn), ankle: r4(A), pole: r4(pole), g: flex - knee }; };
  const foot = L => ({ mode: 'free', frame: 'hips', ankle: L.ankle, rot: [[r4(AX.left), +(K.PF - L.g).toFixed(3)]], poleLow: L.pole });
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
  id: 'vid-d-baby-freeze', name: 'Breaking 定格：baby freeze（右侧着地）', nameEn: 'Breaking freeze: baby freeze (right side down)',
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
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: ['torso|thighR', 'torso|thighL', 'torso|upperArmR', 'torso|forearmR', 'thighL|thighR', 'shinL|shinR'] },
  vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
};
