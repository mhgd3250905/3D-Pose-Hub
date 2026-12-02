// vid-d-bboy-onehand Breaking popular-science static pose No.6: one-hand handstand freeze（单手倒立 freeze：右手单手撑地、掌平贴、
// 腕背伸约 90°，右臂伸直锁住、右肩叠在右手正上方；身体倒立并整体向支撑手一侧倾（髋移到右手上方），重心落在右掌上；左手向体侧伸出
// 平衡 / 造型、不碰地；双腿宽分腿（straddle）伸直、脚尖绷；头看支撑手附近的地面）
// (video clip library r7, 2026-12-02; tools/vid-library-r7/vid-d-bboy-onehand-*). A STATIC still for the video library (not a training
// action, not in any App / pack); one pose held for the whole 1 s loop, rendered from the baby-freeze cameras (q34 / side). New file.
// Pipeline = the air chair A one (vid-d-bboy-airchair-a.js: explicit pelvis basis + world free hands + spec legs), rewritten here (not
// imported): the support hand is a world 'free' hand with the palm flat (normal -Y, wrist joint WY above the floor, as air chair A, whose
// right palm lands 190 verts within 4 mm), the pelvis joint P is not a knob but solved so the right shoulder joint sits straight above
// the right wrist at the arm's length (ARMK; S0 = extra shoulder offset), and the legs / left arm are given in rest / world terms.
// World: floor y = 0 (no mat), head down. The pelvis basis is the standing one turned upside down about world Z (rest left +X -> world -X,
// rest up +Y -> world -Y, rest front +Z -> world +Z: the chest faces +Z = the side camera, the body's right side is +X), then tilted TILT
// about world Z (- = the feet / hips swing toward +X = over the right hand: the lateral shift of a one-arm handstand), PITCH about world X
// (+ = the feet toward +Z = the chest side), YAW about world Y.
// Hand convention = the accepted handstands (t-wall-handstand-hold, vid-d-bboy-handstand): fingers toward the body's BACK side (-Z), thumb
// inside, turned out FIN deg toward the body's right (+X).
// Legs [hip flexion, knee flexion, hip adduction (+ = toward the other leg, - = straddle), hip rotation (+ = internal)] deg, rest frame.
// Knobs: tools/vid-library-r7/vid-d-bboy-onehand-design.mjs (offline centre-of-mass estimate) + sandbox probes (check-freeze-v7, measured
// V5 centre of mass over the measured right-palm contact polygon). Numbers: tools/vid-library-r7/vid-d-bboy-onehand-SELFCHECK.md.
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';

export const DUR = 1;
// ---- hub rest joints / lengths (E.R / E.L, training-human-v3 armfix rig; same values as vid-d-bboy-airchair-a.js)
const R = {
  pelvis: [0, 0.96332867, 0.0082285], waist: [0, 1.08534518, 0.00450109],
  leftShoulder: [0.1879072, 1.37005047, -0.0041962], rightShoulder: [-0.1879072, 1.37005027, -0.0041962],
  leftHip: [0.081543, 0.91573807, 0.0036963], rightHip: [-0.081543, 0.91573807, 0.0036963],
};
export const UA = 0.25678053, FA = 0.22804645, TH = 0.40974002, SH = 0.41677254;
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));
const D2R = Math.PI / 180;

export const BO = /*KNOBS*/{
  TILT: -32.0, PITCH: -4.44, YAW: 0,          // pelvis basis tilt (deg): TILT about world Z (- = hips toward +X, over the right hand), PITCH about world X
  WAIST: [[0, 0, 1], 0],                // optional spine bend (world axis, deg; engine chest.waist about the posed waist)
  RW: [0, 0], WY: 0.0265,               // right wrist joint (x, z) on the floor and its height (palm flat; 29 mm = air chair A, 26.5 widens the 4 mm patch)
  ARMK: 0.9998,                         // right shoulder-wrist distance / (UA + FA): ~1 = straight, locked
  S0: [0, 0],                           // extra right-shoulder offset (x, z) from straight above the wrist (m)
  FIN: 20,                              // right fingers: toward -Z (the body's back) turned out FIN deg toward +X (the body's right)
  RROLL: 0,                             // right palm roll about the finger axis (deg, + = the little-finger side down)
  RPOLE: [0.3, 0, -1],                  // right elbow pole (world dir from the arm middle)
  RTW: [0, 0],                          // right [upperArmTwist, elbowTwist] deg (hub limb twist), if the forearm needs it
  LDIR: [-1, 0.4, 0], LREACH: 0.481,    // left wrist = left shoulder + unit(LDIR) * LREACH (out to the side, a little toward the feet)
  LNRM: [0, -1, 0], LPOLE: [0, 0.3, -1], LTW: [0, 0],
  LEG_R: [10, 0, -40, -15], LEG_L: [10, 0, -40, -15],
  PF: 50,                               // foot plantar flexion (toes pointed)
  HEAD: [-60, 0, -20],                   // v5r2 head [flexion, lateral, rotation] deg (- = extension: eyes toward the floor by the hand)
}/*KNOBS*/;

export function makePose(K) {
  const B0 = { x: [-1, 0, 0], y: [0, -1, 0], z: [0, 0, 1] };   // inverted, chest +Z
  const f = v => rot(rot(rot(v, [0, 0, 1], K.TILT), [1, 0, 0], K.PITCH), [0, 1, 0], K.YAW || 0);
  const AX = { left: f(B0.x), up: f(B0.y), front: f(B0.z) };
  const toW = v => add(add(mul(AX.left, v[0]), mul(AX.up, v[1])), mul(AX.front, v[2]));
  const wAx = nrm(K.WAIST[0]), wDeg = K.WAIST[1];
  const qW = v => rot(v, wAx, wDeg);
  // right shoulder joint straight above the right wrist at the arm's length -> pelvis joint P
  const W = [K.RW[0], K.WY, K.RW[1]];
  const S = add(W, [K.S0[0], (UA + FA) * K.ARMK, K.S0[1]]);
  const P = sub(sub(S, toW(sub(R.waist, R.pelvis))), qW(toW(sub(R.rightShoulder, R.waist))));
  const low = src => add(P, toW(sub(src, R.pelvis)));
  const W0 = low(R.waist);
  const up = src => add(W0, qW(toW(sub(src, R.waist))));
  const G = { P, RS: up(R.rightShoulder), LS: up(R.leftShoulder), RHIP: low(R.rightHip), LHIP: low(R.leftHip), AX, W, W0 };
  const legRest = (s, [flex, knee, ad, hr = 0]) => { const sg = s === 'left' ? 1 : -1, H = s === 'left' ? R.leftHip : R.rightHip, fl = flex * D2R, g = (flex - knee) * D2R;
    let Kn = add(H, mul([0, -Math.cos(fl), Math.sin(fl)], TH)), A = add(Kn, mul([0, -Math.cos(g), Math.sin(g)], SH));
    const tAx = sub(Kn, H); if (hr) A = add(Kn, rot(sub(A, Kn), tAx, sg * hr));
    const d = -sg * ad; Kn = add(H, rot(sub(Kn, H), [0, 0, 1], d)); A = add(H, rot(sub(A, H), [0, 0, 1], d));
    // knee pole: the rest front turned by the same hip rotation / abduction (a straight leg: the kneecap direction)
    const fr = rot(rot([0, 0, 1], tAx, sg * hr), [0, 0, 1], d);
    const pole = add(Kn, mul(nrm(add(mul(fr, 0.6), sub(Kn, mul(add(H, A), 0.5)))), 0.3));
    return { knee: r4(Kn), ankle: r4(A), pole: r4(pole), g: flex - knee, tAx: toW(tAx), hr: sg * hr, d, kneeW: low(Kn), ankleW: low(A) }; };
  const foot = L => ({ mode: 'free', frame: 'hips', ankle: L.ankle,
    rot: [[r4(AX.left), +(K.PF - L.g).toFixed(3)], [r4(nrm(L.tAx)), L.hr], [r4(AX.front), L.d]], poleLow: L.pole });
  const LR = legRest('right', K.LEG_R), LL = legRest('left', K.LEG_L);
  G.RK = LR.kneeW; G.RA = LR.ankleW; G.LK = LL.kneeW; G.LA = LL.ankleW;
  const fin = [Math.sin(K.FIN * D2R), 0, -Math.cos(K.FIN * D2R)];
  // palm normal (out of the palm, toward the floor) tipped toward the thumb side (up x finger) by RROLL: the little-finger edge goes down
  const thumb = [fin[2], 0, -fin[0]], rnrm = [thumb[0] * Math.sin(K.RROLL * D2R), -Math.cos(K.RROLL * D2R), thumb[2] * Math.sin(K.RROLL * D2R)];
  const LW = add(G.LS, mul(nrm(K.LDIR), K.LREACH));
  G.LW = LW; G.fin = fin;
  const desc = {
    pelvis: r4(P),
    hips: { up: r4(AX.up), front: r4(AX.front) },
    chest: { waist: [[r4(wAx), wDeg]] },
    hands: {
      right: { mode: 'free', frame: 'world', relax: 0, wrist: r4(W), finger: r4(fin), normal: r4(rnrm),
        pole: r4(add(mul(add(G.RS, W), 0.5), mul(nrm(K.RPOLE), 0.25))), upperArmTwist: K.RTW[0], elbowTwist: K.RTW[1] },
      left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(LW), finger: r4(nrm(K.LDIR)), normal: r4(nrm(K.LNRM)),
        pole: r4(add(mul(add(G.LS, LW), 0.5), mul(nrm(K.LPOLE), 0.25))), upperArmTwist: K.LTW[0], elbowTwist: K.LTW[1] },
    },
    feet: { right: foot(LR), left: foot(LL) },
    constraints: [],
    solve: { vars: [] },
  };
  return { desc, G };
}
export const geo = (K = BO) => makePose(K).G;
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand (fingers spread)
// probes: globalThis.__ohVariants = [knob overrides per frame] turns every pose value into a per-frame track (as vid-d-bboy-handstand.js)
const VARS = globalThis.__ohVariants || null;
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
    highlight: { groups: ['deltoids', 'triceps'], side: 'right', pulseAt: [], pulseBase: 0.3 },
    camera: { dir: [-0.62, 0.38, 0.69], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 0 },
    frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
    stillAt: 0,
    shadow: { joints: [], blobs: [], bands: [] },
    props: [],
    keyFrames: [0],
    qa: { pins: [{ c: 'handR', when: 'always' }],
      straight: [{ j: 'elbow.right', min: 172 }, { j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
      allowContact: ['upperArmR|torso', 'upperArmL|torso'] },
    vid: { library: 'vid-library-r7', status: 'draft-sample', still: true, reviewed: false, releaseEligible: false },
  };
}

export default makeSpec(BO, { id: 'vid-d-bboy-onehand', name: 'Breaking 科普静态姿态 No.6：单手倒立 freeze（右手单手撑地，右臂锁直、肩叠在手上，身体向支撑手侧移，左手侧伸，宽分腿）', nameEn: 'Breaking basics still No.6: one-hand handstand freeze (right hand only, locked straight arm, shoulder stacked over the hand, body shifted over the hand, left arm out to the side, wide straddle)' });
