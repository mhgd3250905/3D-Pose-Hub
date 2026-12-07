// h-towel-isometric-row 坐姿毛巾套脚静力划船 (Seated Foot-Anchored Towel Row Hold) · fitness-r14-anti batch 26 (2026-12-06).
// Seated tall flush on a mat with both legs straight together and knees softly bent (~157 deg), heels planted on the mat (0.0 mm drift).
// The middle of a long towel loops cleanly around the outer sole edges and balls of both feet while both closed fists grip the two ends
// beside the lower chest with elbows tucked back alongside the ribs (~72-78 deg). From a relaxed setup (slight ~18 mm downward towel slack),
// pulling taut locks the hands in place (0.0 mm drift across hold) while retracting & depressing the shoulder blades and lifting the chest
// proudly for the isometric hold, then smoothly relaxing.
// Distinguish from: h-band-row (dynamic seated resistance-band row with full long-arm extension/pull), h-seated-towel-calf-stretch
// (unilateral straight-arm calf stretch), h-towel-isometric-deadlift (standing hinge deadlift hold).
// Frame: upright +Y, front +Z, body left = +X, floor y = 0. Loop 6.0 s (180 frames, 30 fps, exact f179 == f0).
import { build, UA, FA, sg, r4, REST } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, lerp, win, bodyX, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const D2R = Math.PI / 180;

export const CAL = {
  PEL: [0, 0.125, 0.005],    // glutes & thighs seated dead-flush on mat (~0-2 mm, zero mat penetration)
  HIP_TILT: 4.0,             // upright seated pelvis
  FOOT_X: 0.090,             // legs together on mat
  FOOT_Z: 0.815,             // straight legs with soft knee bend (~157 deg), heels planted 0.0 mm drift
  FOOT_PITCH: -74,           // heels on mat, forefeet upright so towel wraps balls of both feet cleanly
  CX: -0.09564,              // grip center in hand local frame (_fb11h-raise / h-towel-isometric-deadlift)
  CY: -0.02992,
  DBZ: -0.006,
};

// 0.00..0.35 relaxed start -> 0.35..1.25 pull taut & ramp isometric row -> 1.25..4.75 steady isometric hold -> 4.75..5.65 relax -> 5.65..6.00 settled
export const effortAt = t => (t < 4.75 ? win(t, 0.35, 1.25) : 1 - win(t, 4.75, 5.65));

const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

const waistDegAt = t => +lerp(3.5, -5.5, effortAt(t)).toFixed(3);
const shiftAt = t => {
  const e = effortAt(t);
  return r4([0, lerp(0.002, -0.010, e), lerp(0.014, -0.024, e)]);
};

// World-space 2-bone arm solve with fists beside lower chest & elbows tucked close to ribs (natural ~72-78 deg rowing angle, low elbowTwist)
function armAt(s, t) {
  const e = effortAt(t);
  const g = sg(s);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HIP_TILT]] };
  const waist = [[[1, 0, 0], waistDegAt(t)]];
  const bx = bodyX(CAL.PEL, hips, waist);
  const sh = shiftAt(t);
  const S = add(bx.shoulder(s), bx.dirUp(sh));

  // Hands pull ~20 mm to take out towel slack, then lock dead-still beside lower chest during hold (0.0 mm drift)
  const W = [g * 0.205, lerp(0.352, 0.365, e), lerp(0.220, 0.195, e)];

  // Exact 2-bone elbow position E on shoulder->wrist circle, tucked cleanly back & slightly outside ribs
  const u0 = sub(W, S);
  const d = Math.hypot(...u0);
  const u = mul(u0, 1 / d);
  const ap = (UA * UA - FA * FA + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(1e-6, UA * UA - ap * ap));
  // Preferred elbow bend direction: backward (-Z), slightly downward (-Y), gently outward (±X) to stay tucked near ribs
  const pref = nrm([g * 0.14, -0.42, -0.90]);
  const nBend = nrm(sub(pref, mul(u, dot(pref, u))));
  const E = add(add(S, mul(u, ap)), mul(nBend, h));
  // Plane-aligned elbow pole keeps elbowTwist small and armMinRadius high
  const pole = add(E, mul(nBend, 0.30));

  // Forearm direction E -> W; slight 5 deg relaxed downward wrist dip at e=0 creates a subtle slack bow, snapping neutral at e=1
  const F = nrm(sub(W, E));
  const wristDip = lerp(5.0, 0.0, e);
  const Fh = nrm(rotV(F, [1, 0, 0], wristDip));

  // Neutral hammer grip: palms face inward (-g, 0, 0), thumbs up (+Y)
  const palm0 = [-g, 0, 0];
  const n0 = nrm(sub(palm0, mul(Fh, dot(palm0, Fh))));
  const xL = s === 'left' ? Fh : mul(Fh, -1);
  const yL = mul(n0, -1);
  const zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { S, E, W: r4(W), finger: r4(R(PF[s][0])), normal: r4(R(PF[s][1])), pole: r4(pole) };
}

const hand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => armAt(s, t).W,
  finger: t => armAt(s, t).finger,
  normal: t => armAt(s, t).normal,
  pole: t => armAt(s, t).pole,
});

const foot = s => ({
  mode: 'floor',
  at: [sg(s) * CAL.FOOT_X, CAL.FOOT_Z],
  heading: sg(s) * 2,
  pitch: CAL.FOOT_PITCH,
  pole: [sg(s) * 0.10, 0.85, 0.45],
});

const P = build(DUR, {
  pelvis: CAL.PEL,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.HIP_TILT]] },
  chest: { waist: [[[1, 0, 0], waistDegAt]] },
  shoulders: { shift: shiftAt },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { effort: effortAt });

// Tight closed-fist grip wrapped around the rolled towel ends (v5r2-ext.js 19-DOF finger rig, zero wrist seam)
const perFrame = (dur, fn) => Array.from({ length: Math.round(dur * 30) }, (_, i) => fn(i / 30));
const GRIP_FIST = [86, 98, 62, -2, 86, 98, 62, 0, 86, 98, 60, -2, 84, 94, 56, -4, 48, 34, 54];
const handGrip = perFrame(DUR, () => GRIP_FIST);
const headGaze = perFrame(DUR, t => [+lerp(4, -2, effortAt(t)).toFixed(2), 0, 0]);

// Continuous rolled towel: outer foot-wrap widened +14 mm laterally and -12 mm toward sole to clear outer sneaker walls cleanly
const FIST = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ] });
const TAIL = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX + 0.01 : CAL.CX - 0.01, CAL.CY, CAL.DBZ - 0.075] });
const FOOT_SIDE = s => ({ bone: s + 'Foot', offset: [sg(s) * 0.080, -0.068, 0.146] });
const FOOT_CORNER = s => ({ bone: s + 'Foot', offset: [sg(s) * 0.078, -0.098, 0.146] });
const FOOT_SOLE = s => ({ bone: s + 'Foot', offset: [0, -0.100, 0.146] });
const TOWEL = { r: 0.014, sag: 0, colour: '#d0b789' };

export default {
  id: 'h-towel-isometric-row',
  name: '坐姿毛巾套脚静力划船',
  nameEn: 'Seated Foot-Anchored Towel Row Hold',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: headGaze, hands: { left: handGrip, right: handGrip } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'scapular', 'biceps'], side: 'both', pulseTrack: 'effort', pulseBase: 0.35 },
  camera: {
    dir: [0.85, 0.32, 0.45],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.15, k: 0.94, drift: 0, at: 3.0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 880, height: 640, cx: 512, cy: 545 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [
    { type: 'mat', at: [0, 0, 0.44], size: [0.80, 1.92, 0.006], yaw: 0 },
    // Left towel run: tail through fist -> fist -> outer ball of left foot -> corner -> sole
    { type: 'band', from: TAIL('left'), to: FIST('left'), ...TOWEL },
    { type: 'band', from: FIST('left'), to: FOOT_SIDE('left'), ...TOWEL },
    { type: 'band', from: FOOT_SIDE('left'), to: FOOT_CORNER('left'), ...TOWEL },
    { type: 'band', from: FOOT_CORNER('left'), to: FOOT_SOLE('left'), ...TOWEL },
    // Continuous across both soles (middle of towel wrapping both forefeet)
    { type: 'band', from: FOOT_SOLE('left'), to: FOOT_SOLE('right'), ...TOWEL },
    // Right towel run: sole -> corner -> outer ball of right foot -> fist -> tail
    { type: 'band', from: FOOT_SOLE('right'), to: FOOT_CORNER('right'), ...TOWEL },
    { type: 'band', from: FOOT_CORNER('right'), to: FOOT_SIDE('right'), ...TOWEL },
    { type: 'band', from: FOOT_SIDE('right'), to: FIST('right'), ...TOWEL },
    { type: 'band', from: FIST('right'), to: TAIL('right'), ...TOWEL },
  ],
  keyFrames: [0.1, 0.8, 3.0, 5.9],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['pelvis|floor', 'footL|floor', 'footR|floor', 'thighL|thighR', 'shinL|shinR', 'handL|towel', 'handR|towel', 'footL|towel', 'footR|towel'],
  },
};
