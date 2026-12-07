// h-tuck-front-lever 单杠团身前水平 (Tuck Front Lever Hold) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Derived from t-hanging-leg-raise (same pull-up bar, hub bar-grasp fists, 15 mm active-hang scapular depression, side camera).
// Straight-arm hang (arms at the hang's own 178 deg reach, never bent), then the whole straight-arm unit rotates about the bar:
// the hips pitch back LEAN deg so the trunk lies close to level, back to the floor, face up, while both knees tuck to the chest;
// the hands roll around the bar by the arm's own tilt (ALPHA, shoulders toward the head side, the bar over the lower chest) about the
// static fists, so the wrist extends by ALPHA. Pelvis is authored exactly (shoulder centre = wrist + rotated hang offset), so the arm length is the hang's at every frame.
// Loop 8 s: 0.8 s hang, 1.8 s tuck + lean back into the lever, 3.0 s hold, 1.8 s back down, hang.
import previous from './t-hanging-leg-raise.js';
import { R, TH, SH, scripted, curve } from './_thomas-armfix-r1.mjs';
const T = 8, LEAN = -84, ALPHA = 27, FLEX = 118, KB = 140, PF = 30;
const tuck = curve([[0, 0], [0.8, 0], [2.2, 1], [6.0, 1], [7.4, 0]], T);
const lean = curve([[0, 0], [1.0, 0], [2.6, 1], [5.6, 1], [7.2, 0]], T);
const D = Math.PI / 180;
const rx = (v, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]);
const s = structuredClone(previous);
s.id = 'h-tuck-front-lever'; s.name = '单杠团身前水平'; s.nameEn = 'Tuck Front Lever Hold';
const b = s.pose.base;
// Hands: the legacy-fix-r2 shoulder-width fixed bar grip (fixed-bar-grip-r1 gripPoseFixed of bars x +-0.19, y 2.15, z 0.02,
// palm [0, 0.33513, -0.94217], as the t-hanging-leg-raise recipe), written out so the sandbox preview and the recipe's
// bar-grasp adapt give the same static fists. The fists stay put; the straight arm rotates about the wrist by ALPHA.
b.hands.left = { ...b.hands.left, wrist: [0.2143, 2.08252, -0.03009], finger: [-0.49335, 0.8691, 0.03565], normal: [0.02561, -0.02646, 0.99932], pole: [0.65, 1.78, -0.10] };
b.hands.right = { ...b.hands.right, wrist: [-0.2143, 2.08252, -0.03009], finger: [0.49335, 0.8691, 0.03565], normal: [-0.02561, -0.02646, 0.99932], pole: [-0.65, 1.78, -0.10] };
// elbow poles fixed in the world (the hang's chest-frame poleUp evaluated at the hang): the arm keeps its long-axis twist while
// the chest rotates under it, so the forearm does not wring against the static fist
const SR = [0, 1.370247, -0.004196], RP = R.pelvis;          // rest shoulder centre / rest pelvis
const W = [0, 2.08252, -0.03009];                             // wrist (y, z)
const UA = 0.2567805323, FA = 0.2280465039, LA = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(177 * Math.PI / 180));
const DX = 0.2143 - 0.187907;                                 // wrist x outside the shoulder joint
const dS = [0, -Math.sqrt(LA * LA - DX * DX), 0.005];        // wrist -> shoulder joint in the hang (elbow 177 deg)
// The 15 mm active-hang scapular depression (V5 scapulaShift, chest frame) is kept pointing at the floor in the world at every
// pitch: drawn by V5 only, so the engine arm IK sees the shoulder 15 mm higher (closer to the bar) and never over-reaches.
const shiftC = pitch => rx([0, -0.015, 0], -pitch);
b.hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] };
b.feet = { left: { mode: 'free', frame: 'hips' }, right: { mode: 'free', frame: 'hips' } };
b.constraints = []; b.solve = { vars: [], reg: {} };
const fn = t => {
  const k = tuck(t), q = lean(t), pitch = LEAN * q, a = ALPHA * q, o = {};
  const sh = shiftC(pitch), S = sub(add(W, rx(dS, a)), rx(sh, pitch));   // shoulder centre (rest) = V5 joint minus the drawn depression
  o['shoulders.shift.0'] = 0; o['shoulders.shift.1'] = sh[1]; o['shoulders.shift.2'] = sh[2];
  const P = sub(S, rx(sub(SR, RP), pitch));
  o['pelvis.0'] = 0; o['pelvis.1'] = P[1]; o['pelvis.2'] = P[2]; o['hips.rot.0.1'] = pitch;
  for (const side of ['left', 'right']) {
    // legs (hips frame): thigh flexes FLEX*k forward/up, knee bends KB*k; knee caps keep facing the thigh's front
    const f = 3 + (FLEX - 3) * k, kb = 3 + (KB - 3) * k, g = f - kb, sg = side === 'left' ? 1 : -1, hip = R.hip[side];
    const td = [sg * 0.03, -Math.cos(f * D), Math.sin(f * D)], kn = add(hip, td.map(x => x * TH));
    const an = add(kn, [sg * 0.005, -SH * Math.cos(g * D), SH * Math.sin(g * D)]);
    const pole = add(kn, [sg * 0.05, 0.5 * Math.sin(f * D), 0.5 * Math.cos(f * D)]);
    an.forEach((v, i) => { o[`feet.${side}.ankle.${i}`] = v; }); pole.forEach((v, i) => { o[`feet.${side}.poleLow.${i}`] = v; });
    o[`feet.${side}.rot.0.0.0`] = 1; o[`feet.${side}.rot.0.0.1`] = 0; o[`feet.${side}.rot.0.0.2`] = 0; o[`feet.${side}.rot.0.1`] = -g + PF;
  }
  return o;
};
const SC = scripted(b, fn, T);
SC.tracks.hold = Array.from({ length: T * 30 }, (_, i) => [+(i / 30).toFixed(5), +Math.min(tuck(i / 30), lean(i / 30)).toFixed(5), 'linear']);
s.timeline = { duration: T, tracks: SC.tracks };
s.pose.deltas = { ...SC.deltas, hold: {} };
s.highlight = { groups: ['lats', 'abs'], side: 'both', pulseTrack: 'hold', pulseBase: 0.3 };
s.camera = { ...s.camera, dir: [1, 0.12, -0.3], pad: 0.12, at: 4, drift: 0 };
s.stillAt = 4; s.keyFrames = [0.3, 1.8, 4, 6.5];
s.qa = { ...(s.qa || {}), straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }] };
delete s.thomasSupplement;
export default s;
