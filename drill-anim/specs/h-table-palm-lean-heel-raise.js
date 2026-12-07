// h-table-palm-lean-heel-raise 扶桌压掌踮脚前倾 (table palm press with heel raise and forward lean) · fitness-yao
// (Hark, 2026-12-07, branch hark/fitness-yao). Source: B站「刀刻特Yao」云上压 BV1wTpg6ZEdm (candidates-yao-w1 #6).
// Stand a step back from a desk, lean forward, arms straight, both palms flat on the edge of the desk, fingers forward. Rise onto the
// balls of the feet and let the body weight travel forward onto the palms (the wrists are pressed further back), pause, lower the heels
// and bring the weight back. Hands never leave the desk; small range.
// Facing +Z, head up (+Y), body left = +X. Desk = backless chair prop at hip height (as h-countertop-wrist-weight-shift).
// Feet: floor mode, pitch = heel raise about the ball of the foot (ankle slides forward TOE (1 - cos) so the ball stays put, as
// h-calf-raise). Hands: fixed world wrists on the desk top. Pelvis height and depth solved (vars py, pz) so both arms keep the
// straight-arm reach ARM and both legs the near-straight reach KNEE; the forward lean of the trunk is prescribed (LEAN0 -> LEAN1).
// Loop 6 s = 1 rep: still 0-0.5, rise/press 0.5-2.0, hold 2.0-3.0, lower 3.0-5.0, still 5.0-6.0.
import { build, keys } from './_home-armfix-r1.mjs';

const DUR = 6;
export const CAL = { DESK: 0.76, WY: 0.792, HZ: 0.318, HX: 0.19, FZ: -0.37, FX: 0.15, TOE: 0.18, PITCH: 26, LEAN0: 34, LEAN1: 38,
  ARM: 172, KNEE0: 173, KNEE1: 176, PY: 0.88, PZ: -0.18 };
export const u = keys([[0, 0], [0.5, 0], [2.0, 1], [3.0, 1], [5.0, 0]], DUR);
const th = t => CAL.PITCH * u(t) * Math.PI / 180;
const az = t => CAL.TOE * (1 - Math.cos(th(t)));
export const desk = { type: 'chair', at: [0, 0, CAL.HZ + 0.26 - 0.03], yaw: 180, height: CAL.DESK, width: 0.90, depth: 0.52, back: 0,
  colour: '#5a4f46', padColour: '#858075' };
const hand = sign => ({ mode: 'free', frame: 'world', wrist: [sign * CAL.HX, CAL.WY, CAL.HZ], finger: [sign * 0.05, 0, 1],
  normal: [0, -1, 0], relax: 0, pole: [sign * 0.45, 1.0, CAL.HZ - 0.35] });
const foot = sign => ({ mode: 'floor', at: t => [sign * CAL.FX, +(CAL.FZ + az(t)).toFixed(5)], heading: sign * 6,
  pitch: t => +(CAL.PITCH * u(t)).toFixed(4), pole: [sign * 0.2, 0.5, 0.7] });
const motion = build(DUR, {
  pelvis: [0, CAL.PY, CAL.PZ],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(CAL.LEAN0 + (CAL.LEAN1 - CAL.LEAN0) * u(t)).toFixed(4)]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [
    ...['left', 'right'].map(s => ({ type: 'reach', limb: s + 'Arm', angle: CAL.ARM, weight: 1 })),
    ...['left', 'right'].map(s => ({ type: 'reach', limb: s + 'Leg', angle: t => +(CAL.KNEE0 + (CAL.KNEE1 - CAL.KNEE0) * u(t)).toFixed(4), weight: 1 })),
  ],
  solve: { vars: ['py', 'pz'], reg: { py: 30, pz: 30 }, iters: 40 },
}, { press: u });

export default {
  id: 'h-table-palm-lean-heel-raise',
  name: '扶桌压掌踮脚前倾', nameEn: 'Table Palm Press with Heel Raise',
  sourceBatch: 'fitness-yao', fps: 30, size: 1080, alignClavicles: false, props: [desk],
  modelProfile: 'training-human-v2plus',
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  highlight: { groups: ['forearms', 'calves'], side: 'both', pulseTrack: 'press', pulseBase: 0.35 },
  timeline: { duration: DUR, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  camera: { dir: [1, 0.22, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'],
    pad: 0.16, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 850, cx: 512, cy: 518 }, stillAt: 2.5,
  shadow: { joints: [], blobs: [], bands: [] },
  keyFrames: [0.25, 1.25, 2.5, 4.0],
  qa: { pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })), allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
