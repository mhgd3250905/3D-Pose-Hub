// h-split-stance-overhead-reach 分腿站双臂上举 (split stance overhead reach) · fitness-b11 (Hark, 2026-12-04, branch qua/fitness-b11-hark).
// Split stance (front foot flat, back heel up), arms hanging at the sides, palms in. Raise both straight arms forward and up overhead,
// hold, lower; ribs down, no arching of the low back. Then step to switch legs (the back foot steps through to the front, the old front
// foot steps back) and repeat on the other leg.
// 10.667 s loop (320 frames) = two halves of 5.333 s: A = left foot front (the stance of h-split-stance-single-arm-band-row), B = its
// mirror. Each half: still 0-0.3 s, raise 0.3-1.5 s, hold 1.5-2.5 s, lower 2.5-3.7 s, still 3.7-3.8 s, switch 3.8-5.1 s (back foot
// steps forward to beside the front foot 3.8-4.45 s, then the old front foot steps back 4.45-5.1 s; pelvis follows the feet), still
// 5.1-5.333 s (so the last frame equals the first).
// t = 0 = 10.667 s (stance A, arms down; loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Feet: floor mode (engine
// footPose), the back foot pitched PITCH deg toes-down (heel up, toes on the floor), stepping feet lifted LIFT m on a sine arc.
// Arms (chest coordinates): flexion phi from hanging to overhead in a plane ABD deg out, elbows ELB deg soft, palms facing each other.
// Round 2: round 1 turned the elbow pit with the flexion (forward -> up -> back) and read V5 pinch 0.840-0.846 with the arms up
// (V5 elbow pit 120-174 deg off): pit now forward (hanging) -> toward the midline (arms level) -> forward again (overhead), as the
// front raise and the towel side bend that pass: V5 0.852 (hub 0.993), but f319 caught the end of the switch step (foot 8.5 mm up):
// the switch now ends at 5.1 s of each half. Foot pins are checked per planted window (the switch steps move the feet).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { D2R, armOf, handOf, nrm, slerpV } from './_fb11h-raise.mjs';

const DUR = 32 / 3, HALF = 16 / 3;
export const CAL = { PX: 0.018, PY: 0.914, FX: 0.132, ZF: 0.196, ZB: -0.26, HF: 5, HB: 7, PITCH: 25, LIFT: 0.06,
  PHI0: 4, PHI1: 170, ABD: 8, ELB: 6 };
const u = t => ((t % DUR) + DUR) % DUR;
export const rOf = t => { const x = u(t) % HALF; return x < 2.5 ? win(x, 0.3, 1.5) : 1 - win(x, 2.5, 3.7); };
// stance as a function of time: which half, and the step phases s1 (back foot forward) / s2 (front foot back)
function stance(t) {
  const x = u(t), h = x < HALF ? 0 : 1, y = x - h * HALF;
  const s1 = win(y, 3.8, 4.45), s2 = win(y, 4.45, 5.1);
  const frontSide = h === 0 ? 'left' : 'right', backSide = h === 0 ? 'right' : 'left';
  return { s1, s2, frontSide, backSide, y };
}
const arc = (y, a, b) => (y > a && y < b) ? Math.sin(Math.PI * (y - a) / (b - a)) : 0;
function footAt(t, s) {
  const S = stance(t), c = CAL, g = sg(s);
  if (s === S.backSide) {        // steps forward in s1 (heel down as it goes), then is the new front foot
    return { at: [g * c.FX, c.ZB + (c.ZF - c.ZB) * S.s1], heading: g * (c.HB + (c.HF - c.HB) * S.s1), pitch: c.PITCH * (1 - S.s1),
      lift: c.LIFT * arc(S.y, 3.8, 4.45) };
  }
  return { at: [g * c.FX, c.ZF + (c.ZB - c.ZF) * S.s2], heading: g * (c.HF + (c.HB - c.HF) * S.s2), pitch: c.PITCH * S.s2,
    lift: c.LIFT * arc(S.y, 4.45, 5.1) };
}
const pelvisAt = t => { const S = stance(t), c = CAL, g = S.frontSide === 'left' ? 1 : -1;
  const zMid = (c.ZF + c.ZB) / 2, dz = (c.ZF - zMid) * (S.s1 - S.s2);
  return [g * c.PX * (1 - 2 * S.s2) * (S.s2 > 0 ? 1 : 1), c.PY, -0.043 + dz]; };
export function armU(r, s, c = CAL) {
  const g = sg(s), f = (c.PHI0 + (c.PHI1 - c.PHI0) * r) * D2R, ab = c.ABD * D2R;
  const a = nrm([g * Math.sin(ab), -Math.cos(f) * Math.cos(ab), Math.sin(f) * Math.cos(ab)]);
  const u = f / (90 * D2R), pit = u <= 1 ? slerpV([0, 0, 1], [-g, 0, 0.0001], u) : slerpV([-g, 0, 0.0001], [0, 0, 1], Math.min(1, u - 1));
  return armOf(s, a, pit, [-g, 0, 0], c.ELB);
}
const hand = s => handOf(s, t => armU(rOf(t), s));
const foot = s => ({ mode: 'floor', at: t => r4(footAt(t, s).at), heading: t => +footAt(t, s).heading.toFixed(3),
  pitch: t => +footAt(t, s).pitch.toFixed(3), lift: t => +footAt(t, s).lift.toFixed(4), poleLow: [sg(s) * 0.18, 0.53, 0.8] });
const P = build(DUR, {
  pelvis: t => r4(pelvisAt(t)), hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { lift: rOf });
export const probe = { rOf, armU, footAt, pelvisAt };
export default {
  id: 'h-split-stance-overhead-reach', name: '分腿站双臂上举', nameEn: 'Split Stance Overhead Reach',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'abs', 'glutes'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [-1, 0.15, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 2.0, 4.6, 7.3],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
