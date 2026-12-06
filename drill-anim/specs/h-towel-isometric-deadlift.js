// h-towel-isometric-deadlift 踩毛巾等长硬拉 (Foot-Anchored Towel Isometric Deadlift) · antigravity/fitness-r14-anti
// Stance: both feet hip-width apart stepping on the middle of a long towel (0.0 mm drift), knees bent (~106 deg),
// hips hinged (~65 deg) with a flat neutral back, arms straight (elbow >= 172 deg), palms facing backward (overhand grip)
// with closed fists gripping the two ends of the towel at mid-shin height (~0.32 m) outside the shins (zero knee/shoe clipping).
// Visible progression (6.0 s, 180 frames at 30 fps, exact f179 == f0 loop):
//   - 0.00..0.15 s: slack setup pose (segmented towel forms a smooth ~28 mm forward slack arc)
//   - 0.15..1.15 s (first 1.0 s): pull slack out — segmented towel smoothly straightens into a razor-straight taut line
//   - 1.15..2.05 s: ramp isometric deadlift pull — push feet into floor, drive hips/chest subtly (chest lift <= 20 mm)
//   - 2.05..4.55 s: steady isometric pull hold (highlight peak on glutes / hamstrings / erectors)
//   - 4.55..5.80 s: smooth release back to slack setup pose -> 5.80..6.00 s settled at exact f0.
// Coordinate frame: upright +Y, front +Z, body left = +X, floor y = 0.
import { build, TH, SH, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, lerp, win, bodyX, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const D2R = Math.PI / 180;
export const CAL = {
  ANK_Y: 0.0840,
  FX: 0.120,
  ANCH_X: 0.208,   // cleanly outside the outer sneaker upper (+20 mm past sole wall)
  ANCH_Y: 0.015,
  ANCH_Z: 0.075,   // centered directly under midfoot arch
  ELB_FLEX: 5.2,   // straight arm ~174.8 deg (>= 172 deg across entire loop)
  CX: -0.09564,
  CY: -0.02992,
  DBZ: -0.006,
};

// First 1.0 s (0.15..1.15 s): towel pulls from slack arc -> taut straight line; released 5.15..5.80 s
export const tautAt = t => (t < 4.55 ? win(t, 0.15, 1.15) : 1 - win(t, 5.15, 5.80));
// Isometric pull phase (1.15..2.05 s ramp -> 2.05..4.55 s peak hold -> 4.55..5.15 s release): subtle chest lift <= 20 mm
export const effortAt = t => (t < 4.55 ? win(t, 1.15, 2.05) : 1 - win(t, 4.55, 5.15));

// Hand local-to-world reference basis from training-human-v3-armfix (same as h-towel-overhead-side-bend / h-db-bent-over-row)
const PF = {
  left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]],
};

export function bodyState(t) {
  const u = tautAt(t), e = effortAt(t);
  const shinDeg = lerp(18.0, 17.7, e);
  const thighDeg = lerp(56.0, 55.7, e);
  const hingeDeg = 66.8 - 0.6 * u - 1.0 * e;   // 66.8 -> 66.2 -> 65.2 deg (flat neutral back; total chest lift ~16 mm <= 20 mm)
  const waistDeg = -0.5 * e;                    // subtle thoracic pride during isometric effort
  const sr = shinDeg * D2R, tr = thighDeg * D2R;
  const kz = SH * Math.sin(sr), ky = CAL.ANK_Y + SH * Math.cos(sr);
  const hz = kz - TH * Math.sin(tr), hy = ky + TH * Math.cos(tr);
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +hingeDeg.toFixed(3)]] };
  const waist = [[[1, 0, 0], +waistDeg.toFixed(3)]];
  const hOff = bodyX([0, 0, 0], hips, waist).hip('left');
  const pel = [0, +(hy - hOff[1]).toFixed(5), +(hz - hOff[2]).toFixed(5)];
  const bx = bodyX(pel, hips, waist);
  return { u, e, pel, hips, waist, bx, hingeDeg, waistDeg, kneeZ: kz, kneeY: ky };
}

export function armState(t, s) {
  const g = sg(s);
  const st = bodyState(t);
  const S = st.bx.shoulder(s);
  // Gentle 3.0 deg pre-pull arm slack -> taut vertical pull during first 1.0 s, staying cleanly outside shins/knees
  const armFwdDeg = lerp(-0.5, -3.5, st.u) - 0.6 * st.e;
  const a = nrm([g * 0.062, -Math.cos(armFwdDeg * D2R), Math.sin(armFwdDeg * D2R)]);
  // Natural slight elbow flexion (~5.2 deg -> elbow ~174.8 deg >= 172 deg) with elbows pointing backward-outward
  const bendDir = nrm([-g * 0.25, 0, 1.0]);
  const np = nrm(sub(bendDir, mul(a, dot(bendDir, a))));
  const F = nrm(add(a, mul(np, Math.tan(CAL.ELB_FLEX * D2R))));
  const E = add(S, mul(a, UA));
  const W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.35));

  // Gentle +8.5 deg wrist pitch in slack setup creates a smooth ~28 mm forward slack arc, then snaps dead neutral (0 deg) when taut
  const wristTiltDeg = lerp(8.5, 0.0, st.u);
  const Fh = rotV(F, [1, 0, 0], -wristTiltDeg);
  // Palms facing backward (-Z, pronated overhand grip), thumbs inward toward each other
  const n0 = [0, 0, -1];
  const n1 = nrm(sub(n0, mul(F, dot(n0, F))));
  const nh = nrm(rotV(n1, [1, 0, 0], -wristTiltDeg));

  const xL = s === 'left' ? Fh : mul(Fh, -1);
  const yL = mul(nh, -1);
  const zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { S, E, W, F, Fh, nh, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}

const hand = s => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  wrist: t => r4(armState(t, s).W),
  finger: t => r4(armState(t, s).finger),
  normal: t => r4(armState(t, s).normal),
  poleUp: t => r4(armState(t, s).pole),
});

const foot = s => ({
  mode: 'floor',
  at: [sg(s) * CAL.FX, 0.0],
  heading: 0,
  pole: [sg(s) * 0.14, 0.50, 0.90],
});

const P = build(DUR, {
  pelvis: t => bodyState(t).pel,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +bodyState(t).hingeDeg.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +bodyState(t).waistDeg.toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { taut: tautAt, effort: effortAt });

// Tight closed-fist grip wrapped around the rolled towel (v5r2-ext.js 19-DOF finger rig, zero wrist seam)
const perFrame = (dur, fn) => Array.from({ length: Math.round(dur * 30) }, (_, i) => fn(i / 30));
const GRIP_FIST = [86, 98, 62, -2, 86, 98, 62, 0, 86, 98, 60, -2, 84, 94, 56, -4, 48, 34, 54];
const handGrip = perFrame(DUR, () => GRIP_FIST);
const headGaze = perFrame(DUR, () => [-18, 0, 0]);

// Exact f90 collinear towel segments with 5 mm joint overlap so consecutive tubes join seamlessly (zero notches/gaps)
const FIST = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ] });
const TAIL_IN = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ + 0.044] });
const TAIL_OUT = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ - 0.052] });
const MID_TOP_HI = s => ({ bone: s + 'Hand', offset: [sg(s) * 0.20216, -0.05754, 0.00323] });
const MID_TOP_LO = s => ({ bone: s + 'Hand', offset: [sg(s) * 0.21180, -0.06004, 0.00406] });
const MID_BOT_HI = s => ({ bone: s + 'Forearm', offset: [sg(s) * 0.52703, -0.11050, 0.01301] });
const MID_BOT_LO = s => ({ bone: s + 'Forearm', offset: [sg(s) * 0.53651, -0.11366, 0.01339] });
const ANCH = s => [sg(s) * CAL.ANCH_X, CAL.ANCH_Y, CAL.ANCH_Z];
const TOWEL = { r: 0.018, sag: 0, colour: '#d0b789' };

export const probe = { tautAt, effortAt, bodyState, armState };

export default {
  id: 'h-towel-isometric-deadlift',
  name: '踩毛巾等长硬拉',
  nameEn: 'Foot-Anchored Towel Isometric Deadlift',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5r2: { fps: 30, head: headGaze, hands: { left: handGrip, right: handGrip } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glutes', 'hamstrings', 'erectors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.35 },
  camera: {
    dir: [-0.82, 0.16, 0.62],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'],
    pad: 0.16,
    k: 0.96,
    drift: 0,
    at: 3.0,
    fitTimeline: true,
  },
  frame: { mode: 'fit', width: 820, height: 840, cx: 512, cy: 520 },
  stillAt: 3.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    // Continuous under-foot flat towel strip extending slightly past both outer sole anchors (zero corner gap, clears shoes)
    { type: 'band', from: [-CAL.ANCH_X - 0.008, CAL.ANCH_Y, CAL.ANCH_Z], to: [CAL.ANCH_X + 0.008, CAL.ANCH_Y, CAL.ANCH_Z], ...TOWEL },
    // Left 3-segment overlapped towel rise (gentle ~28 mm slack arc at f0 -> razor-straight taut line at f36..f136) + gripped towel end through fist
    { type: 'band', from: [CAL.ANCH_X, CAL.ANCH_Y - 0.002, CAL.ANCH_Z], to: MID_BOT_HI('left'), ...TOWEL },
    { type: 'band', from: MID_BOT_LO('left'), to: MID_TOP_HI('left'), ...TOWEL },
    { type: 'band', from: MID_TOP_LO('left'), to: FIST('left'), ...TOWEL },
    { type: 'band', from: TAIL_IN('left'), to: TAIL_OUT('left'), ...TOWEL },
    // Right 3-segment overlapped towel rise + gripped towel end through fist
    { type: 'band', from: [-CAL.ANCH_X, CAL.ANCH_Y - 0.002, CAL.ANCH_Z], to: MID_BOT_HI('right'), ...TOWEL },
    { type: 'band', from: MID_BOT_LO('right'), to: MID_TOP_HI('right'), ...TOWEL },
    { type: 'band', from: MID_TOP_LO('right'), to: FIST('right'), ...TOWEL },
    { type: 'band', from: TAIL_IN('right'), to: TAIL_OUT('right'), ...TOWEL },
  ],
  keyFrames: [0.0, 0.6, 1.5, 3.0],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['footL|floor', 'footR|floor'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
