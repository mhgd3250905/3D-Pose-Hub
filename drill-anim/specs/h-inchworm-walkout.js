// h-inchworm-walkout 毛毛虫手走 (Inchworm Walkout) · fitness-r14-anti batch 29 (2026-12-06).
// Bodyweight full-body inchworm walkout: stand tall with straight legs -> fold forward with soft-straight knees (~152 deg,
// world-space forward knee pole) to plant flat palms in front of the toes -> walk both hands forward step-by-step (6 crisp
// alternating steps) through a high inverted-V inchworm pike into a razor-straight high plank (hands directly under shoulders,
// straight arms ~173 deg, straight legs ~174 deg, shoulder-hip-ankle ~179 deg on fixed balls of feet) -> 0.9 s plank hold ->
// walk both hands back step-by-step -> stand smoothly back up tall to exact f0.
// Distinguish from: h-plank-to-down-dog (stays on all fours without standing or hand-walking), h-step-back-squat-thrust (feet step back
// while hands stay planted), h-lateral-plank-walk (sideways walk in plank), h-dd-shoulder (downward dog shoulder press).
// Frame: facing +Z, head +Y, body left = +X, floor y = 0. Loop 8.0 s (240 frames, 30 fps, exact f239 == f0).
import { build, sg, r4, REST } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { add, sub, mul, nrm, dot, lerp, ez, clamp01, bodyX } from './_fb4a-body.mjs';

const DUR = 8.0;
const D2R = Math.PI / 180;
const L_TRUNK = REST.shoulder('left')[1] - REST.hip('left')[1]; // 0.45431 m hip->shoulder trunk length
const H_OFF_Y = REST.hip('left')[1] - REST.pelvis[1];           // -0.04759 m
const H_OFF_Z = REST.hip('left')[2] - REST.pelvis[2];           // -0.00453 m

export const CAL = {
  FX: 0.120,         // hip-width standing/plank feet
  HX: 0.195,         // hand lateral spacing (under shoulders)
  WY_FLOOR: 0.032,   // flat palm wrist height on floor
  Z_FOLD: 0.39,      // hand touchdown Z cleanly ~21 cm ahead of toes (separates chest from knees cleanly)
  Z_PLANK: 1.35,     // hand Z directly under shoulders in straight-leg high plank
  STEP_LIFT: 0.045,  // alternating hand step clearance above floor (m)
  TOE_Z: 0.160,      // rest ankle->toe baseline; compensated at pitch=70 so toes stay fixed at ~0.180 m
};

const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const winS = (t, a, b) => ez((t - a) / (b - a));

// Symmetric 8.0 s inchworm loop (f239 == f0)
const foldAt = t => (t < 4.0 ? winS(t, 0.35, 1.75) : 1 - winS(t, 6.25, 7.65));
const walkAt = t => (t < 4.0 ? winS(t, 1.75, 3.55) : 1 - winS(t, 4.45, 6.25));

// 6 crisp alternating hand steps out (0.39 -> 1.35 m) and exact mirror 6 steps back
const STEPS_OUT = [
  ['left',  1.75, 2.05, 0.39, 0.60],
  ['right', 2.05, 2.35, 0.39, 0.79],
  ['left',  2.35, 2.65, 0.60, 0.98],
  ['right', 2.65, 2.95, 0.79, 1.17],
  ['left',  2.95, 3.25, 0.98, 1.35],
  ['right', 3.25, 3.55, 1.17, 1.35],
];
const STEPS_BACK = [
  ['right', 4.45, 4.75, 1.35, 1.17],
  ['left',  4.75, 5.05, 1.35, 0.98],
  ['right', 5.05, 5.35, 1.17, 0.79],
  ['left',  5.35, 5.65, 0.98, 0.60],
  ['right', 5.65, 5.95, 0.79, 0.39],
  ['left',  5.95, 6.25, 0.60, 0.39],
];

function handStep(s, t) {
  if (t <= 1.75 || t >= 6.25) return { z: CAL.Z_FOLD, lift: 0 };
  if (t >= 3.55 && t <= 4.45) return { z: CAL.Z_PLANK, lift: 0 };
  const list = t < 4.0 ? STEPS_OUT : STEPS_BACK;
  let z = t < 4.0 ? CAL.Z_FOLD : CAL.Z_PLANK;
  let lift = 0;
  for (const [sd, a, b, z0, z1] of list) {
    if (sd !== s) continue;
    if (t >= b) {
      z = z1;
    } else if (t > a) {
      const f = sm((t - a) / (b - a));
      z = lerp(z0, z1, f);
      lift = CAL.STEP_LIFT * Math.sin(Math.PI * f);
      break;
    }
  }
  return { z, lift };
}

// Calibrated ankle Z vs foot pitch so ball-of-foot toe contact stays pinned at z ~ 0.180 m without sliding
const toeDz = p => -0.075 * Math.sin(p * D2R) + 0.16 * Math.cos(p * D2R);
const footPitchAt = t => 70 * sm(walkAt(t) / 0.85);
const ankleZAt = p => CAL.TOE_Z - toeDz(p) - 0.057 * (p / 70);
const ankleYEst = p => 0.084 + 0.076 * (p / 70);

// Closed-form straight-leg circular arc + analytical shoulder-height pitch:
// - Stand (f=0): L_leg = 0.822 m (knee ~173 deg), pitch = 2 deg
// - Fold  (f=1, w=0): L_leg = 0.802 m (knee ~152 deg, forward knee pole), S.y = 0.495 m (pitch ~148 deg)
// - Walk  (f=1, w in 0..1): hip rides exact straight-leg arc (97 deg -> 16 deg) keeping legs straight (152..174 deg)
//   and hips high (inverted-V inchworm pike) while trunk pitch solves S.y(w) for smooth zero-clamp hand steps
// - Plank (f=1, w=1): L_leg = 0.822 m, theta_leg = 16 deg, S.y = 0.511 m (pitch = 74 deg -> shoulder-hip-ankle ~179 deg!)
function bodyAt(t) {
  const f = foldAt(t);
  const w = walkAt(t);
  const fp = footPitchAt(t);
  const az = ankleZAt(fp);
  const ay = ankleYEst(fp);

  let Lleg, thDeg, pitch;
  if (w <= 0) {
    Lleg = lerp(0.822, 0.780, f);
    thDeg = lerp(90.0, 82.0, f);
    const hipYFold = 0.084 + 0.780 * Math.sin(82 * D2R);
    const pitchFold = Math.acos(Math.max(-1, Math.min(1, (0.485 - hipYFold) / L_TRUNK))) / D2R;
    pitch = lerp(2.0, pitchFold, f);
  } else {
    Lleg = lerp(0.780, 0.822, w);
    thDeg = lerp(82.0, 16.0, w);
    const hipY = ay + Lleg * Math.sin(thDeg * D2R);
    const targetSY = lerp(0.485, 0.511, w) - 0.038 * Math.sin(Math.PI * w);
    const c = Math.max(-0.98, Math.min(0.98, (targetSY - hipY) / L_TRUNK));
    pitch = Math.acos(c) / D2R;
  }

  const hipY = ay + Lleg * Math.sin(thDeg * D2R);
  const hipZ = az + Lleg * Math.cos(thDeg * D2R);
  // Invert pel -> hip offset under pitch about +X: (0, y', z') = (0, y*cos - z*sin, y*sin + z*cos)
  const pr = pitch * D2R;
  const dyH = H_OFF_Y * Math.cos(pr) - H_OFF_Z * Math.sin(pr);
  const dzH = H_OFF_Y * Math.sin(pr) + H_OFF_Z * Math.cos(pr);
  const pel = [0, hipY - dyH, hipZ - dzH];

  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +pitch.toFixed(3)]] };
  const waist = [[[1, 0, 0], 0]];
  const bx = bodyX(pel, hips, waist);
  return { f, w, pel: r4(pel), pitch: +pitch.toFixed(3), bx };
}

function handAt(s, t) {
  const g = sg(s);
  const st = bodyAt(t);
  const S = st.bx.shoulder(s);
  const hs = handStep(s, t);

  // Relaxed straight hanging arms at stand -> smooth fold touchdown -> alternating flat-palm floor steps
  const wStand = [g * 0.215, S[1] - 0.478, S[2] + 0.025];
  const wFloor = [g * CAL.HX, CAL.WY_FLOOR + hs.lift, hs.z];
  let W;
  if (st.w > 0) {
    W = wFloor;
  } else {
    const f = st.f;
    const raw = [lerp(wStand[0], wFloor[0], f), lerp(wStand[1], wFloor[1], f), lerp(wStand[2], wFloor[2], f) + 0.05 * Math.sin(Math.PI * f)];
    const dVec = sub(raw, S);
    const d = Math.hypot(...dVec);
    W = d > 0.4832 ? add(S, mul(dVec, 0.4832 / d)) : raw;
  }

  const dVec = sub(W, S);
  const d = Math.hypot(...dVec);
  if (d > 0.4832) W = add(S, mul(dVec, 0.4832 / d));

  // Elbow pole points cleanly backward (-Z) and slightly outward (±X)
  const pole = [W[0] + g * 0.08, Math.max(W[1] + 0.24, (S[1] + W[1]) * 0.5), W[2] - 0.34];

  const floorWeight = sm((st.f - 0.55) / 0.45);
  const fingerStand = [0, -0.99, 0.14];
  const normalStand = [-g, 0, 0];
  const fingerFloor = [0, 0, 1];
  const normalFloor = [0, -1, 0];
  const finger = nrm([
    lerp(fingerStand[0], fingerFloor[0], floorWeight),
    lerp(fingerStand[1], fingerFloor[1], floorWeight),
    lerp(fingerStand[2], fingerFloor[2], floorWeight),
  ]);
  const n0 = nrm([
    lerp(normalStand[0], normalFloor[0], floorWeight),
    lerp(normalStand[1], normalFloor[1], floorWeight),
    lerp(normalStand[2], normalFloor[2], floorWeight),
  ]);
  const normal = nrm(sub(n0, mul(finger, dot(n0, finger))));
  return { W: r4(W), finger: r4(finger), normal: r4(normal), pole: r4(pole) };
}

const hand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => handAt(s, t).W,
  finger: t => handAt(s, t).finger,
  normal: t => handAt(s, t).normal,
  pole: t => handAt(s, t).pole,
});

// World-space forward knee pole (`pole`, NOT `poleLow`) guarantees knees ALWAYS bend naturally forward, never inverted or crossed!
const foot = s => ({
  mode: 'floor',
  at: t => r4([sg(s) * CAL.FX, ankleZAt(footPitchAt(t))]),
  heading: sg(s) * 2,
  pitch: footPitchAt,
  pole: [sg(s) * 0.14, 0.55, 1.80],
});

const P = build(DUR, {
  pelvis: t => bodyAt(t).pel,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => bodyAt(t).pitch]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { fold: foldAt, walk: walkAt });

const handTrack = perFrame(DUR, t => {
  const k = sm((foldAt(t) - 0.55) / 0.45);
  return SHAPES.relax.map((v, i) => +(v * (1 - k) + SHAPES.flat[i] * k).toFixed(2));
});
const headTrack = perFrame(DUR, t => {
  const w = walkAt(t), f = foldAt(t);
  return [+lerp(0, lerp(8, -14, w), f).toFixed(2), 0, 0];
});

export default {
  id: 'h-inchworm-walkout',
  name: '毛毛虫手走',
  nameEn: 'Inchworm Walkout',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headTrack, hands: { left: handTrack, right: handTrack } },
  highlight: { groups: ['abs', 'deltoids', 'hamstrings'], side: 'both', pulseTrack: 'walk', pulseBase: 0.3 },
  camera: {
    dir: [0.92, 0.22, 0.38],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.15, k: 0.90, drift: 0, at: 4.0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 535 },
  stillAt: 4.0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftPalm', 'rightPalm'], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.10, 1.75, 2.80, 4.00],
  qa: {
    pins: [{ c: 'footL', when: 'params.walk<0.01' }, { c: 'footR', when: 'params.walk<0.01' }],
    allowContact: ['footL|floor', 'footR|floor', 'handL|floor', 'handR|floor'],
  },
};
