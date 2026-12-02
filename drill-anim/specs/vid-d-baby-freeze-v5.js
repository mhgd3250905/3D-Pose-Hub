// vid-d-baby-freeze-v5 Breaking crossed-knee baby freeze, folded waist（右侧着地，右手主撑，腰部内折 + 右侧屈，右膝搭左肘外后侧，左腿在后上方屈膝勾起）
// (video clip library r7 v5, 2026-12-02; tools/vid-library-r7). A STATIC still for the video library (not a training action, not in any
// App / pack); one pose held for the whole 1 s loop, rendered from two cameras (q34 / side). Fifth version after vid-d-baby-freeze.js
// (v1), -open.js (v2), -cross.js / -cross-alt.js (v3), -v4.js (v4); all unchanged. 开哥 2026-12-02 on v4: "腰部是有一些内折叠的这样 右腿膝盖
// 才可以放到左手胳膊肘上 另外 左腿在后上方是弯曲勾起来的 形成一个好看的姿势摆放".
//   Kept from v4 exactly: the whole upper body (chest pose, both arms, both hands / wrists, right elbow pole, head and its floor contact)
//   = v4 to the micrometre; legs' knee-on-elbow rule; right shin / foot folding; cameras, framing, switches, QA block.
//   Changed: (1) the waist folds: the pelvis is re-oriented against the fixed chest by flexion 20 + right side-bend 25 + twist 15 deg
//   (pelvis frame), spread over the V5 spine chain as the V5 runtime's fitSpine allows (see LUMBAR / THORAX); (2) right leg re-solved
//   for the folded pelvis (knee on the back / outside of the left elbow); (3) left leg bent and hooked up behind; left foot hooked (PF_L).
//   Maths = vid-d-baby-freeze-cross.js makePose / makeSpec (copied here, not imported) with four additions: YAW (pelvis turn about
//   world +Y), the hub lumbar segment rotation LUMBAR (engine.js chest.body, new), the upper-body bend THORAX as one
//   world axis-angle (engine.js chest.waist) in place of FLEX / LAT, and PF_L (left foot pointing, default PF). With LUMBAR = identity,
//   THORAX = v4's waist bend and YAW 0 this file reproduces v4 exactly (sandbox: every V5 joint within 0.0014 mm).
// Knobs solved offline by tools/vid-library-r7/design-v5.py. See tools/vid-library-r7/SELFCHECK-R7-V5.md.
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { BF as BF_V3 } from './vid-d-baby-freeze-cross.js';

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

// ---- knobs (BF_V3 = vid-d-baby-freeze-cross.js BF: RH, WY, FIN_R, PF are v3's = v4's; its FLEX / LAT are not used here)
export const BF = /*KNOBS*/{
  ...BF_V3,
  // pelvis (hips frame): prone basis rolled ROLL (right side down), head end tipped PITCH down, then turned YAW about world +Y (new)
  ROLL: 31.0382, PITCH: 20.6301, YAW: 6.3557,
  P: [0.00415, 0.47528, -0.16518],          // pelvis joint (world)
  // spine fold (v5): total pelvis -> chest rotation = flexion 20 / right side-bend 25 / twist 15 deg (pelvis frame, R = Ry(tw) Rz(lat)
  // Rx(flex)); chest (everything above the V5 torso joint: shoulders, arms, head) is v4's to the micrometre, so the support is v4's.
  // LUMBAR / THORAX = the hub rotations (world axis, deg) that put the hub torso pivot where the V5 spine chain with the split
  // a 0.8655 / b 1 lands (V5 fitSpine then picks exactly that split: L3 87 %, T12/L1 13 %, torso joint 0 %)
  LUMBAR: [[-0.177581, 0.251536, -0.951417], 4.9935],
  THORAX: [[-0.268366, -0.335158, 0.903133], 41.40678],
  ELB: [-0.0927, 1.0464, 0.1906],           // right elbow pole target, pelvis rest frame (= v4's world point: same right-arm pole)
  LH: [-0.2, 0.0], FIN_L: [-0.225, 0.9743], LPOLE: [0.7903, 0.5644, 0.2386],   // left arm: v4
  // legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation (- = external)] deg, spec parameterisation
  // right: knee on the back / outside of the left elbow (mesh gap 0.7 mm), knee 50 deg, foot folded back (as v4); left: hip extended 30
  // and abducted 45 (thigh up and behind the torso), knee 95 flexion (85 deg included), shank hooked back toward the head side
  LEG_R: [153.14, 130, -38.48, -25], LEG_L: [-30, 95, -45, 30],
  PF_L: 10,                                 // left foot: 10 deg plantar flexion vs the shin (foot hooked; right foot keeps PF 40, pointed)
  HEAD: [2.7324, -44.4648, 5.8727],         // v5r2 head: v4 (right temple on the floor)
}/*KNOBS*/;

// ---- the pose for a knob set K (pure; the default export uses BF; tools/vid-library-r7 probes call it per frame with variants)
export function makePose(K) {
  const B0 = { x: [0, 0, 1], y: [-1, 0, 0], z: [0, -1, 0] };   // prone, head -X (rest +X left, +Y up, +Z front -> world)
  const f = v => rot(rot(rot(v, [1, 0, 0], -K.ROLL), [0, 0, 1], K.PITCH), [0, 1, 0], K.YAW || 0);
  const AX = { left: f(B0.x), up: f(B0.y), front: f(B0.z) };
  const toW = v => add(add(mul(AX.left, v[0]), mul(AX.up, v[1])), mul(AX.front, v[2]));
  const low = src => add(K.P, toW(sub(src, R.pelvis)));
  // spine (v5): hub lumbar segment (pelvis joint -> waist) turned by LUMBAR = [world axis, deg] (engine chest.body), the upper body
  // above the waist by THORAX = [world axis, deg] more (engine chest.waist, world axes); engine.js body(): up(src) =
  // P + qB (waist - pelvis) + qWw qB (src - waist), qB = LUMBAR * hips
  const qLb = v => rot(v, K.LUMBAR[0], K.LUMBAR[1]), qTh = v => rot(v, K.THORAX[0], K.THORAX[1]);
  const W0 = add(K.P, qLb(toW(sub(R.waist, R.pelvis))));
  const up = src => add(W0, qTh(qLb(toW(sub(src, R.waist)))));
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
  const foot = (L, pf = K.PF) => ({ mode: 'free', frame: 'hips', ankle: L.ankle,
    rot: [[r4(AX.left), +(pf - L.g).toFixed(3)], [r4(nrm(L.tAx)), L.hr], [r4(AX.front), L.d]], poleLow: L.pole });   // fixed 3-entry list (probe tracks keep one shape)
  const rpole = r4(add(G.E, mul(nrm(sub(G.E, mul(add(G.RS, [K.RH[0], K.WY[1], K.RH[1]]), 0.5))), 0.25)));
  const desc = {
    pelvis: r4(K.P),
    hips: { up: r4(AX.up), front: r4(AX.front) },
    chest: { body: [[nrm(K.LUMBAR[0]), K.LUMBAR[1]]], waist: [[nrm(K.THORAX[0]), K.THORAX[1]]] },
    hands: {
      right: { mode: 'free', frame: 'world', relax: 0, wrist: [K.RH[0], K.WY[1], K.RH[1]], finger: r4(nrm([K.FIN_R[0], 0, K.FIN_R[1]])), normal: [0, -1, 0], pole: rpole },
      left: { mode: 'free', frame: 'world', relax: 0, wrist: [K.LH[0], K.WY[0], K.LH[1]], finger: r4(nrm([K.FIN_L[0], 0, K.FIN_L[1]])), normal: [0, -1, 0], pole: r4(add(G.LS, K.LPOLE)) },
    },
    feet: { right: foot(legRest('right', K.LEG_R)), left: foot(legRest('left', K.LEG_L), K.PF_L ?? K.PF) },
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
// makeSpec(K, meta): the spec object for knob set K (default export = BF)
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

export default makeSpec(BF, { id: 'vid-d-baby-freeze-v5', name: 'Breaking 定格：crossed-knee baby freeze 折腰版（右侧着地，腰部内折，右膝搭左肘，左腿屈膝后上勾）', nameEn: 'Breaking freeze: crossed-knee baby freeze, folded waist (right side down, waist crunched toward the right knee, right knee on the left elbow, left leg bent and hooked up behind)' });
