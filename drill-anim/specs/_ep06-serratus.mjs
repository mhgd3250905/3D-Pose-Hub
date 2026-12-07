// EP.06 push-up plus video clips (Breaking popular-science EP.06「俯卧撑+」, hark/vid-ep06-serratus, 2026-12-07). Shared builder for
//   vid-ep06-pushup-plus (N1, correct: one push-up, then at the locked-elbow top the floor is pushed away: shoulder blades protract
//                        around the ribs, upper back rises / thoracic spine rounds a little),
//   vid-ep06-pushup-sag  (N2, wrong, exaggerated: frame-for-frame the same as N1 except the top: blades squeeze together and drop, chest
//                        sinks between the shoulders, shoulders shrug toward the ears),
//   vid-ep06-plus-kneel  (N3, beginner: kneeling plank, elbows locked the whole time, only the blades move: sink <-> push away).
// Base: drill-anim/specs/_floor-pushup-r1.mjs (h-standard-pushup, unchanged file) for N1/N2, t-kneeling-scap-pushup.js (unchanged) for N3.
// Coordinates as the base: head -X, body faces the floor, body left = +Z, floor = mat top.
// How the top differs (hub engine, drill-anim/page/engine.js, nothing changed there):
//  - scapula translation = pose shoulders.shift (chest frame: +Z = chest front = toward the floor here, +Y = toward the head); the arm is
//    re-solved from the shifted shoulder to the same planted wrist (E.shiftShoulders), elbows stay at the 178.5 deg reach constraint;
//  - hands and feet planted (floor modes); the pelvis is pinned during the top window (two `joint` constraints on the pelvis, weight 0
//    outside the window, ramped in by the `plus` track) to the value the push-up solves at its top (TOP below, measured in the sandbox),
//    and the upper-body rise / sink is taken by the waist bend c0 (solver var, heavily regularised to 0 outside the window), so the
//    pelvis, hands and feet do not move while the chest goes up / down;
//  - V5 draws it with v5.scapulaShift (V5 scapula pivots follow the hub's) and v5.segmentedSpine (the waist bend is spread over V5
//    spineUpper + torso = thoracic, the lumbar segment keeps the pelvis orientation: no sagging low back, no hips piking).
import { floorPushup } from './_floor-pushup-r1.mjs';
import kneel from './t-kneeling-scap-pushup.js';

// N1/N2 timeline (6 s loop, 180 frames): top 0.3 s, down 1.2 s, bottom 0.1 s, up 1.2 s, settle 0.3 s, plus/sag 0.8 s, hold 1.0 s,
// back to neutral 0.6 s, rest 0.5 s.
export const T = { downStart: 0.3, bottom: 1.5, upStart: 1.6, top: 2.8, plusStart: 3.1, plusFull: 3.9, holdEnd: 4.9, back: 5.5, dur: 6 };
// solved top-of-push-up pelvis (sandbox probe of the base push-up at t = 0; x, y of the hub pelvis joint)
export const TOP = { px: 0.38964, py: 0.41770 };

const pin = (axis, value) => ({ type: 'joint', joint: 'pelvis', axis, value, weight: 0 });

// r2 (2026-12-07, 开哥「不够体现把背部拱起来」): optional `arch` for the correct version only (N2 passes none, so N2 is unchanged):
//   bodyDeg  - extra trunk rotation at the pelvis (hub chest.body, world Z; negative = trunk end up): the spine leaves the pelvis rising, the
//              solver's waist bend c0 then flexes the chest back down onto the locked arms -> V5 segmentedSpine draws lumbar / thoracic /
//              chest as a convex arc (dome between the blades) instead of one straight tilt; the pelvis position and orientation stay;
//   press    - extra blade protraction (m) ramped in over the 1.0 s hold (`press` track): continued push, a few mm, no dead frames;
//   headDeg  - per-frame extra neck/head extension (v5r2.head flex, negative = chin up) scaled by the plus track: the hub head is rigid
//              with the chest, so the flexed chest would drop the face; this keeps the gaze on the floor ahead of the hands.
const cosE = u => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
export function trackAt(keys, t, dur) {
  let v = keys[0][1];
  for (let i = 0; i < keys.length; i++) {
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1] || [dur, keys[0][1]];
    if (t >= ta && t < tb) return va + (vb - va) * cosE((t - ta) / Math.max(tb - ta, 1e-6));
    if (t >= tb) v = vb;
  }
  return v;
}
export function pushupPlus({ id, name, nameEn, shift, note, arch = null }) {
  const s = floorPushup({ id, name, nameEn, reps: 1 });
  s.timeline = {
    duration: T.dur,
    tracks: {
      down: [[0, 0], [T.downStart, 0], [T.bottom, 1], [T.upStart, 1], [T.top, 0]],
      plus: [[0, 0], [T.plusStart, 0], [T.plusFull, 1], [T.holdEnd, 1], [T.back, 0]],
      ...(arch?.press ? { press: [[0, 0], [T.plusFull, 0], [T.holdEnd, 1], [T.back, 0]] } : {}),
    },
  };
  const b = s.pose.base;
  b.chest = arch ? { body: [[[0, 0, 1], 0]], waist: [[[0, 0, 1], 0]] } : { waist: [[[0, 0, 1], 0]] };
  b.shoulders = { shift: [0, 0, 0] };
  const P = b.pelvis;
  b.constraints = [...b.constraints, pin([1, 0, 0], TOP.px), pin([0, 1, 0], TOP.py)];
  b.solve = { vars: ['px', 'py', 'h0', 'c0'], reg: { px: 1, py: 1, h0: 0.01, c0: 1000 }, iters: 60 };
  // down delta (base builder) indexes the first 7 constraints; the two pins are 7, 8.
  s.pose.deltas.plus = {
    shoulders: { shift },
    // shoulderCenter-over-hands (index 6) off at the top: the shoulders move with the blades
    constraints: [{}, {}, {}, {}, {}, {}, { weight: 0 }, { weight: 40 }, { weight: 40 }],
    solve: { reg: { px: 1, py: 1, h0: 0.01, c0: 0.01 } },
    ...(arch ? { chest: { body: [[[0, 0, 1], arch.bodyDeg]] } } : {}),
  };
  // arch: the waist bend must be free for the whole ramp, else (c0 reg blends 1000 -> 0.01 linearly with `plus`) the trunk rotation is
  // traded for a pelvis tilt mid-transition. `free` frees c0 in the first 0.15 s of the plus (the trunk rotation is still ~0 there) and
  // re-locks it in the last 0.15 s of the return (with the pelvis pins off and c0 free the top has a second solution); `plus` no longer
  // touches the c0 reg.
  if (arch) {
    delete s.pose.deltas.plus.solve.reg.c0;
    s.pose.deltas.free = { solve: { reg: { c0: 0.01 } } };
    s.timeline.tracks.free = [[0, 0], [T.plusStart, 0], [T.plusStart + 0.15, 1], [T.back - 0.15, 1], [T.back, 0]];
  }
  // continued push during the hold: a few mm of extra blade protraction only (press = metres of shift at the end of the hold)
  if (arch?.press) s.pose.deltas.press = { shoulders: { shift: [0, 0, arch.press] } };
  if (arch?.headDeg) {
    const n = Math.round(T.dur * 30), keys = s.timeline.tracks.plus;
    s.v5r2 = { fps: 30, head: Array.from({ length: n }, (_, f) => [+(arch.headDeg * Math.min(1, trackAt(keys, f / 30, T.dur))).toFixed(3), 0, 0]) };
  }
  s.v5 = { scapulaShift: true, segmentedSpine: true, segmentedSpineAnchor: 'chest' };
  s.highlight = { groups: [], side: 'both' };
  s.camera = { ...s.camera, at: T.top };
  s.keyFrames = [0, T.bottom, T.top, (T.plusFull + T.holdEnd) / 2];
  s.stillAt = (T.plusFull + T.holdEnd) / 2;
  s.ep06 = { note, shift, timeline: T, pelvisPin: TOP, ...(arch ? { arch } : {}) };
  s.qa = { ...s.qa, straight: [...s.qa.straight, { j: 'elbow.left', min: 172, when: 'params.plus>0' }, { j: 'elbow.right', min: 172, when: 'params.plus>0' }] };
  void P;
  return s;
}

// N3 kneeling (6 s, 2 reps of 3 s from the push-away end: hold 0.5, sink 1.0, hold 0.5, push 1.0).
export const TK = { dur: 6, rep: 3 };
export const TOPK = { px: 0.43651, py: 0.29371 };
// r2 arch (N3): `arch` = { shift (extra m of protraction), bodyDeg, headDeg } on a separate `arch` track that is 1 only at the push-away
// end (0 at the middle of each move and over the sink end), so the sink end stays as r1.
export function plusKneel({ id, name, nameEn, shiftPlus, arch = null }) {
  const s = structuredClone(kneel);
  s.id = id; s.name = name; s.nameEn = nameEn;
  // scap +1 = push away (shiftPlus), -1 = sink (-shiftPlus); same signed-track method as t-kneeling-scap-pushup
  const keys = [];
  for (let r = 0; r < 2; r++) { const t0 = r * TK.rep; keys.push([t0, 1], [t0 + 0.5, 1], [t0 + 1.5, -1], [t0 + 2.0, -1]); }
  s.timeline = { duration: TK.dur, tracks: { scap: keys } };
  if (arch) {
    const ak = [];
    for (let r = 0; r < 2; r++) { const t0 = r * TK.rep; ak.push([t0, 1], [t0 + 0.5, 1], [t0 + 1.0, 0], [t0 + 2.5, 0]); }
    s.timeline.tracks.arch = ak;
  }
  const b = s.pose.base;
  b.chest = arch ? { body: [[[0, 0, 1], 0]], waist: [[[0, 0, 1], 0]] } : { waist: [[[0, 0, 1], 0]] };
  b.shoulders = { shift: [0, 0, 0] };
  // pelvis fixed exactly (base pelvis = the neutral solve, not a solver var); h0 keeps the knees on the mat, c0 (thoracic, via V5
  // segmentedSpine) keeps both elbows at the 178 deg reach. Arms weighted 100 (elbow angle is very sensitive near straight: 1 mm of
  // reach = ~4 deg of elbow).
  const nC = b.constraints.length;
  b.pelvis = [TOPK.px, TOPK.py, 0];
  b.constraints = b.constraints.map(c => c.type === 'reach' ? { ...c, weight: 100 } : c);
  b.solve = { vars: ['h0', 'c0'], reg: { h0: 0.001, c0: 0.01 }, iters: 80 };
  s.pose.deltas = { scap: { shoulders: { shift: shiftPlus } } };
  if (arch) {
    s.pose.deltas.arch = { shoulders: { shift: [0, 0, arch.shift] }, chest: { body: [[[0, 0, 1], arch.bodyDeg]] } };
    if (arch.headDeg) {
      const n = Math.round(TK.dur * 30), ak = s.timeline.tracks.arch;
      s.v5r2 = { fps: 30, head: Array.from({ length: n }, (_, f) => [+(arch.headDeg * trackAt(ak, f / 30, TK.dur)).toFixed(3), 0, 0]) };
    }
  }
  s.v5 = { scapulaShift: true, segmentedSpine: true, segmentedSpineAnchor: 'chest' };
  s.highlight = { groups: [], side: 'both' };
  s.keyFrames = [0.25, 1.75]; s.stillAt = 0.25;
  s.ep06 = { shiftPlus, pelvisPin: TOPK, constraintsBeforePins: nC, ...(arch ? { arch } : {}) };
  delete s.thomasSupplement;
  return s;
}
