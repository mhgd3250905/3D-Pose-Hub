// h-burpee 波比跳 (Burpee, no push-up) · fitness-r14 batch 3 (2026-12-06, sandbox draft, Hark).
// Body, hands and floor plant of h-step-back-squat-thrust, with the two step-backs replaced by one two-foot hop back into a high plank
// and one hop back in, then a vertical jump with both arms overhead (arm/foot jump curves after t-squat-jump), soft landing, stand.
// Stand -> squat, palms down -> hop both feet back to a straight-arm plank (no push-up) -> hop the feet back in -> jump up, arms
// overhead -> land with soft knees -> stand. Facing +Z, head +Y, body left +X.
// Loop 5 s, one rep: 0.2 stand / 0.8 squat, hands down / 0.35 hop back / 0.45 plank / 0.35 hop in / 0.55 rise into the jump /
// 0.4 flight / 0.85 land and stand / 0.45 stand.
import { build, keys, REST, restPtW, sg, armDir, r4 } from './_home-armfix-r1.mjs';

const duration = 5;
const curve = points => keys(points, duration);
// r14fix: squat reaches the bottom at 0.88 s (was 1.0) so the shoulders are low enough when the palms land at 0.95 (f25-28 wrists were
// clamped to the arm's reach).
const crouch = curve([[0, 0], [0.2, 0], [0.88, 1], [2.45, 1], [3.0, 0], [4.5, 0]]);
const B = curve([[0, 0], [1.1, 0], [1.45, 1], [1.9, 1], [2.25, 0]]);          // both feet together: 0 = under the hips, 1 = plank
const back = { right: B, left: B };
const TOES = 0.097, AIR = 0.12;
const jy = curve([[0, 0], [2.85, 0], [3.05, TOES], [3.25, TOES + AIR + 0.0195], [3.45, 0.65 * TOES], [3.65, -0.13], [3.8, -0.14], [4.4, 0]]);
const jLean = curve([[0, 0], [3.45, 0], [3.7, 16], [4.4, 0]]);
const jPitch = curve([[0, 0], [2.85, 0], [3.05, 32], [3.25, 36], [3.45, 20], [3.6, 0], [4.99, 0]]);
const jLift = curve([[0, 0], [3.05, 0], [3.25, AIR], [3.45, 0], [4.99, 0]]);
const over = curve([[0, 0], [2.6, 0], [3.05, 1], [3.4, 1], [3.9, 0]]);          // arms overhead
const swing = t => Math.sin(Math.PI * B(t));
const tilt = t => 3 + 91 * crouch(t) - 18 * B(t) + 12 * swing(t) + jLean(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], tilt(t)]] });
const pelvis = t => [0, 0.952 - 0.448 * crouch(t) - 0.1003 * B(t) + 0.07 * swing(t) + jy(t),
  -0.014 - 0.035 * crouch(t) + 0.084 * B(t) - 0.02 * swing(t) - 0.05 * jLean(t) / 16];
const looseHands = curve([[0, 1], [0.7, 1], [0.95, 0], [2.4, 0], [2.6, 1]]);
const handWidth = 0.208, wristZ = 0.461, AR = 0.4838;
const L = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
const nrm = a => { const n = Math.hypot(...a); return a.map(x => x / n); };
function hand(side) {
  const sign = sg(side);
  const S = t => restPtW(hips(t), pelvis(t), REST.shoulder(side));
  const upDir = nrm(armDir(side, 168, 14));
  // free arm: template reach (down to the floor as the squat deepens, hanging at the sides when standing); for the jump it swings
  // forward and up to overhead along an arc in the side plane (angle interpolated, not the endpoints), straightening as it rises
  const low = t => { const s = S(t), c = crouch(t);
    return [s[0] + sign * (0.044 + 0.065 * (1 - c)), s[1] - 0.456 + 0.060 * c - 0.012 * (1 - c), s[2] + 0.057 + 0.023 * c - 0.03 * (1 - c)]; };
  const arc = t => { const s = S(t), l = low(t), d = l.map((x, i) => x - s[i]), r0 = Math.hypot(...d), w = over(t);
    const a0 = Math.atan2(d[2], -d[1]), a1 = Math.atan2(upDir[2], -upDir[1]) + (Math.atan2(upDir[2], -upDir[1]) < a0 ? 2 * Math.PI : 0);
    const a = a0 + (a1 - a0) * w, r = r0 + (AR - r0) * w, x = d[0] / r0 + (upDir[0] - d[0] / r0) * w;
    const yz = Math.sqrt(Math.max(0, 1 - x * x));
    const u = [x, -Math.cos(a) * yz, Math.sin(a) * yz];
    return { w: r4(s.map((v, i) => v + u[i] * r)), u };
  };
  const freeWrist = t => arc(t).w;
  return {
    plant: { mode: 'floor', at: [sign * handWidth, wristZ], finger: [sign * 0.045, 1],
      pole: [sign * 0.23, 0.20, 0.17] },
    free: { mode: 'free', frame: 'world', wrist: freeWrist,
      finger: t => over(t) > 0 ? r4(arc(t).u) : r4(nrm([sign * 0.04, -1 + 0.93 * crouch(t), 0.12 + 0.84 * crouch(t)])),
      normal: t => r4(nrm(L([-sign * (1 - 0.76 * crouch(t)), -0.08 - 0.91 * crouch(t), -0.06], [-sign, 0, 0.05], over(t)))),
      pole: t => r4(L([sign * (0.43 - 0.22 * crouch(t)), pelvis(t)[1] + 0.07, pelvis(t)[2] - 0.15],
        [S(t)[0] + sign * 0.35, S(t)[1] + 0.3, S(t)[2] - 0.3], over(t))) },
    w: looseHands, blendPole: true, relax: t => 0.75 * looseHands(t),
  };
}
function foot(side) {
  const sign = sg(side), phase = back[side];
  const at = t => [sign * (0.165 - 0.046 * phase(t)), -0.822 * phase(t)];
  const pitch = t => +(74 * phase(t) + jPitch(t)).toFixed(3);
  const clear = t => +(0.06 * Math.sin(Math.PI * phase(t)) + jLift(t)).toFixed(4);
  function kneePole(t) {
    const [x, z] = at(t), a = pitch(t) * Math.PI / 180;
    const ankleY = 0.084 * Math.cos(a) + 0.227 * Math.sin(a) + clear(t);
    const hip = restPtW(hips(t), pelvis(t), REST.hip(side));
    const dy = ankleY - hip[1], dz = z - hip[2], length = Math.hypot(dy, dz);
    return [(hip[0] + x) / 2 + sign * (0.16 + 0.66 * crouch(t) * (1 - phase(t)) + 0.14 * Math.sin(Math.PI * phase(t))),
      (hip[1] + ankleY) / 2 + dz / length, (hip[2] + z) / 2 - dy / length];
  }
  return {
    mode: 'floor', at, heading: t => sign * 12 * (1 - phase(t)), pitch, lift: clear, pole: kneePole,
  };
}
const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], tilt]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { handsFree: looseHands, effort: t => Math.max(crouch(t), over(t)) });

export default {
  id: 'h-burpee', name: '波比跳', nameEn: 'Burpee',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'abs', 'deltoids'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [1, 0.32, 0.41], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee',
    'rightKnee', 'leftToe', 'rightToe'], pad: 0.13, k: 1, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 512 },
  props: [], keyFrames: [0.1, 0.95, 1.7, 2.3, 3.25, 3.75], stillAt: 1.7,
  qa: { pins: [{ c: 'handL', when: 'params.handsFree<0.001' }, { c: 'handR', when: 'params.handsFree<0.001' }],
    straight: [{ j: 'elbow.right', min: 172 }, { j: 'elbow.left', min: 172 }], allowContact: [] },
};
