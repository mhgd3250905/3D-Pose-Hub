// h-wall-elbow-abduction-hold 侧墙屈肘外推静撑 (Standing Wall Elbow Abduction Hold) · fitness-r14 (Hark hark-wallabd, 2026-12-06, branch hark/fitness-r14-wallabd).
// Stand side-on to a wall (wall on the body's left, +X), feet hip-width, outer edge of the near foot about a fist from the wall.
// Near (left) arm: upper arm close to the side, elbow bent 90 deg, forearm pointing forward, thumb up (palm facing in).
// 1) In the first 1.0 s the upper arm swings out a couple of degrees so the outside of the elbow goes from ~1 cm off the wall to
//    touching it; 2) 3.9 s isometric press (arm does not move; effort shown by the highlight pulse, track press);
// 3) 1.0 s release back to ~1 cm off the wall; 0.1 s settle. 6 s loop (180 frames, f0 == f180).
// Far (right) arm hangs relaxed at the side (idle arm of h-shoulder-height-band-external-rotation, mirrored).
// Legs/pelvis: feet of rotator-cuff-C-r2 (hip-width on the floor), pelvis fixed at its solved standing height (legs ~174 deg), no solver; static.
// Arm closed form in chest (rest) coordinates on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs).
// Frame: +Z front, +X = body left, floor y = 0. Wall face at x = WALL_X (yaw -90: face toward -X).
import { build, REST, UA, FA, DEG, r4, add, sub, mul, norm } from './_home-armfix-r1.mjs';
import cableReference from './rotator-cuff-C-r2.js';

const DUR = 6.0;
export const CAL = { ABD_OFF: 4.6, ABD_ON: 7.0, FWD: 4, WALL_X: 0.2570, WALL_Z: 0.06 };
const ez = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export const pressAt = t => (t < 1.0 ? ez(t / 1.0) : t < 4.9 ? 1 : t < 5.9 ? 1 - ez((t - 4.9) / 1.0) : 0);
const { hips, feet } = cableReference.pose.base;
// pelvis fixed where the rotator-cuff-C-r2 standing solve settles (closed form, no solver, so f0 == f180 exactly)
const pelvis = [0, 0.9565, -0.0002];

// left upper arm: ABD deg out from vertical in the frontal plane, FWD deg forward; forearm forward and level (elbow 90 deg), thumb up
export function arm(t) {
  const abd = (CAL.ABD_OFF + (CAL.ABD_ON - CAL.ABD_OFF) * pressAt(t)) * DEG, fw = CAL.FWD * DEG;
  const a = norm([Math.sin(abd), -Math.cos(abd) * Math.cos(fw), Math.cos(abd) * Math.sin(fw)]);
  const S = REST.shoulder('left'), E = add(S, mul(a, UA));
  const F = norm(sub([0, 0, 1], mul(a, a[2])));
  const W = add(E, mul(F, FA));
  const pole = add(E, mul(a, 0.3));
  return { a, E, W, F, pole };
}
const left = { mode: 'free', frame: 'chest', relax: 0,
  wrist: t => r4(arm(t).W), finger: t => r4(arm(t).F), normal: [-1, 0, 0], poleUp: t => r4(arm(t).pole) };
const idleElbow = add(REST.shoulder('right'), mul(norm([-0.22, -1, 0.022]), UA));
const idleForearm = norm([-0.12, -1, 0.09]);
const right = { mode: 'free', frame: 'chest', relax: 1,
  wrist: add(idleElbow, mul(idleForearm, FA)), finger: idleForearm, normal: [1, 0, 0.15], poleUp: idleElbow };
const P = build(DUR, { pelvis, hips, feet, constraints: [], solve: { vars: [], reg: {} }, hands: { left, right } }, { press: pressAt });
export const probe = { arm, pressAt };

export default {
  id: 'h-wall-elbow-abduction-hold', name: '侧墙屈肘外推静撑', nameEn: 'Standing Wall Elbow Abduction Hold',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids'], side: 'left', pulseTrack: 'press', pulseBase: 0.3 },
  breath: 0,
  camera: { dir: [-0.68, 0.16, 1.0], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftShoulder'],
    pad: 0.2, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 520, cy: 540 },
  stillAt: 3.0,
  props: [{ type: 'wall', at: [CAL.WALL_X, 0, CAL.WALL_Z], size: [1.3, 2.2, 0.12], yaw: -90 }],
  keyFrames: [0, 1.0, 3.0, 5.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
