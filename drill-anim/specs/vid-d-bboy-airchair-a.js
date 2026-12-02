// vid-d-bboy-airchair-a Breaking popular-science static pose No.3: classic air chair, version A（单手 air chair 定格 A 版：右手单手撑地，
// 右肘顶右侧腰 / 髋，身体近水平后仰、脸朝上 / 侧上方，左臂自由伸展，双腿「椅子」形：双膝约 90°、两大腿并拢朝上 / 前，小腿下垂，双脚离地）
// (video clip library r7, 2026-12-02; tools/vid-library-r7/vid-d-bboy-airchair-a-*). A STATIC still for the video library (not a training
// action, not in any App / pack); one pose held for the whole 1 s loop, rendered from two cameras (q34 / side) at the baby-freeze v7 scale.
// Pipeline = the baby-freeze one (vid-d-baby-freeze-v5.js makePose / makeSpec), rewritten here (not imported) because the air chair
// differs in the parts that file hard-codes: the left hand is free in the air (world wrist / finger / palm-normal / pole, not on the floor),
// the head touches nothing (HEAD only aims the face), and the spine bend is given as one pelvis-frame [flexion, side-bend, twist] (SP)
// that the spec turns into the hub's world-axis waist rotation (engine.js chest.waist).
// World: floor y = 0 (no mat), head toward -X, right side down; the pelvis basis is the prone one rolled ROLL about the body's long axis
// (ROLL 90 = right side down, front +Z toward the cameras; ROLL 180 = supine), head end tipped PITCH (negative = head end up), turned YAW
// about world +Y. Knobs solved offline by tools/vid-library-r7/vid-d-bboy-airchair-a-design.py, numbers in
// tools/vid-library-r7/vid-d-bboy-airchair-a-SELFCHECK.md.
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';

export const DUR = 1;
// ---- hub rest joints / lengths (E.R / E.L, training-human-v3 armfix rig; same values as vid-d-baby-freeze-v5.js)
const R = {
  pelvis: [0, 0.96332867, 0.0082285], waist: [0, 1.08534518, 0.00450109],
  leftShoulder: [0.1879072, 1.37005047, -0.0041962], rightShoulder: [-0.1879072, 1.37005027, -0.0041962],
  leftHip: [0.081543, 0.91573807, 0.0036963], rightHip: [-0.081543, 0.91573807, 0.0036963],
};
const TH = 0.40974002, SH = 0.41677254;
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));
// pelvis-frame rotation R = Ry(tw) Rz(lat) Rx(flex) (x left, y up, z front) as one axis-angle [axis, deg]
const axisAngle = ([fl, la, tw]) => {
  const c = d => Math.cos(d * Math.PI / 180), s = d => Math.sin(d * Math.PI / 180);
  const Rx = [[1, 0, 0], [0, c(fl), -s(fl)], [0, s(fl), c(fl)]], Rz = [[c(la), -s(la), 0], [s(la), c(la), 0], [0, 0, 1]], Ry = [[c(tw), 0, s(tw)], [0, 1, 0], [-s(tw), 0, c(tw)]];
  const mm = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((t, _, k) => t + A[i][k] * B[k][j], 0)));
  const M = mm(Ry, mm(Rz, Rx)), tr = M[0][0] + M[1][1] + M[2][2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  if (ang < 1e-9) return [[1, 0, 0], 0];
  const ax = [M[2][1] - M[1][2], M[0][2] - M[2][0], M[1][0] - M[0][1]];
  return [nrm(ax), ang * 180 / Math.PI];
};

export const BF = /*KNOBS*/{
  // pelvis: right side down and rolled on toward face-up (ROLL 141.5: belly / chest front (0.16, 0.77, 0.62) = 50 deg above the floor,
  // toward the cameras), head end up 12 deg (PITCH -12: leaning back)
  ROLL: 141.4636, PITCH: -12, YAW: 0,
  P: [0.1034, 0.3472, -0.1204],             // pelvis joint (world); puts the right wrist joint at the world origin
  // spine: 5 deg flexion (the sitting curl) + 22 deg right side-bend (the right flank crunched down onto the elbow: with the arm along
  // the side, |shoulder - elbow| = upper arm only reaches the waist above the iliac crest with this bend)
  SP: [5, 22.0288, 0],
  ELB: [-0.1606, 1.053, -0.0063],           // right elbow target / pole (pelvis rest frame): right flank at the waist, 2 deg toward the back,
                                            // torso surface + 32.5 mm (elbow skin radius) -> skin on skin
  RH: [0.0, 0.0], WY: 0.029,                // right wrist joint (x, z) on the floor, 29 mm high (palm flat), straight under the elbow
  FIN_R: [0.0, -1.0],                       // right fingers -Z: out / away, pointing behind the back (away from the body front and the cameras)
  // left arm: straight (elbow ~165 deg), reaching up and back over the head side for balance / style (37 deg above the floor)
  LW: [-0.6551, 0.7773, -0.3608], LFIN: [-0.6834, 0.602, -0.4131], LNRM: [-0.5152, -0.7985, -0.3114], LPOLE: [0.1545, 0.2396, 0.0934],
  // legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg), hip rotation (+ = internal)] deg (spec parameterisation):
  // chair = hips flexed 95, knees 90, thighs drawn together (adduction 4 each), shins hanging toward the feet end, feet off the floor
  LEG_R: [95, 90, 4, 0], LEG_L: [95, 90, 4, 0],
  PF_R: 30, PF_L: 30,                       // feet: 30 deg plantar flexion vs the shin (toes pointed)
  HEAD: [-10, 0, 25],                       // v5r2 head: chin up 10 (extension), turned 25 toward the sky -> face up / up-and-sideways
}/*KNOBS*/;

// ---- the pose for a knob set K (pure; the default export uses BF; probes call it per frame with variants)
export function makePose(K) {
  const B0 = { x: [0, 0, 1], y: [-1, 0, 0], z: [0, -1, 0] };   // prone, head -X (rest +X left, +Y up, +Z front -> world)
  const f = v => rot(rot(rot(v, [1, 0, 0], -K.ROLL), [0, 0, 1], K.PITCH), [0, 1, 0], K.YAW || 0);
  const AX = { left: f(B0.x), up: f(B0.y), front: f(B0.z) };
  const toW = v => add(add(mul(AX.left, v[0]), mul(AX.up, v[1])), mul(AX.front, v[2]));
  const low = src => add(K.P, toW(sub(src, R.pelvis)));
  const [spAx, spDeg] = axisAngle(K.SP);
  const wAx = nrm(toW(spAx));
  const W0 = low(R.waist);
  const up = src => add(W0, rot(toW(sub(src, R.waist)), wAx, spDeg));
  const G = { RS: up(R.rightShoulder), LS: up(R.leftShoulder), E: low(K.ELB), RHIP: low(R.rightHip), LHIP: low(R.leftHip), AX };
  const legRest = (s, [flex, knee, ad, hr = 0]) => { const sg = s === 'left' ? 1 : -1, H = s === 'left' ? R.leftHip : R.rightHip, fl = flex * Math.PI / 180, g = (flex - knee) * Math.PI / 180;
    let Kn = add(H, mul([0, -Math.cos(fl), Math.sin(fl)], TH)), A = add(Kn, mul([0, -Math.cos(g), Math.sin(g)], SH));
    const tAx = sub(Kn, H); if (hr) A = add(Kn, rot(sub(A, Kn), tAx, sg * hr));
    const d = -sg * ad; Kn = add(H, rot(sub(Kn, H), [0, 0, 1], d)); A = add(H, rot(sub(A, H), [0, 0, 1], d));
    const pole = add(Kn, mul(nrm(sub(Kn, mul(add(H, A), 0.5))), 0.3));
    return { knee: r4(Kn), ankle: r4(A), pole: r4(pole), g: flex - knee, tAx: toW(tAx), hr: sg * hr, d }; };
  const foot = (L, pf) => ({ mode: 'free', frame: 'hips', ankle: L.ankle,
    rot: [[r4(AX.left), +(pf - L.g).toFixed(3)], [r4(nrm(L.tAx)), L.hr], [r4(AX.front), L.d]], poleLow: L.pole });
  const RW = [K.RH[0], K.WY, K.RH[1]];
  const rpole = r4(add(G.E, mul(nrm(sub(G.E, mul(add(G.RS, RW), 0.5))), 0.25)));
  const desc = {
    pelvis: r4(K.P),
    hips: { up: r4(AX.up), front: r4(AX.front) },
    chest: { waist: [[r4(wAx), +spDeg.toFixed(4)]] },
    hands: {
      right: { mode: 'free', frame: 'world', relax: 0, wrist: RW, finger: r4(nrm([K.FIN_R[0], 0, K.FIN_R[1]])), normal: [0, -1, 0], pole: rpole },
      left: { mode: 'free', frame: 'world', relax: 0, wrist: K.LW, finger: r4(nrm(K.LFIN)), normal: r4(nrm(K.LNRM)), pole: r4(add(G.LS, K.LPOLE)) },
    },
    feet: { right: foot(legRest('right', K.LEG_R), K.PF_R), left: foot(legRest('left', K.LEG_L), K.PF_L) },
    constraints: [],
    solve: { vars: [] },
  };
  return { desc, G };
}
export const geo = (K = BF) => makePose(K).G;
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand (fingers spread)
// probes: globalThis.__bfVariants = [knob overrides per frame] turns every pose value into a per-frame track
const VARS = globalThis.__bfVariants || null;
const fnLeaves = (node, get) => typeof node === 'number' ? (t => get(t)) : Array.isArray(node) ? node.map((x, i) => typeof x === 'string' ? x : fnLeaves(x, t => get(t)[i]))
  : (node && typeof node === 'object') ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, typeof v === 'string' ? v : fnLeaves(v, t => get(t)[k])])) : node;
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
    qa: { pins: [{ c: 'handR', when: 'always' }], allowContact: ['torso|upperArmR', 'torso|forearmR', 'thighL|thighR'] },
    vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
  };
}

export default makeSpec(BF, { id: 'vid-d-bboy-airchair-a', name: 'Breaking 科普定格 No.3：air chair A 版（右手单手撑地，右肘顶右侧腰髋，身体近水平后仰脸朝上，左臂伸展，双腿椅子形）', nameEn: 'Breaking freeze No.3: air chair, version A (one-hand support on the right, right elbow driven into the right waist / hip, body near horizontal leaning back face up, left arm extended, both legs in a chair shape)' });
