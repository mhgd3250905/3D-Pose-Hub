// h-jump-lunge 弓步跳（换腿跳） (Jump Lunge) · fitness-r14 batch 5 (2026-12-06, sandbox draft, Hark).
// Lunge geometry of h-reverse-lunge-r5 (bottom: front shin about vertical, front knee ~90 deg, back knee hovering a few cm above the
// floor on the ball of the back foot, trunk tall with an 11 deg lean, hands on the hips), centred under the pelvis. From the bottom,
// drive up until both legs are straight (front heel rises onto the ball of the foot), leave the floor, switch the legs in the air,
// land on the balls of both feet in the other lunge and sink back to the bottom. Jump 1 switches right-front -> left-front, jump 2 back.
// Loop 6 s = two reps; one rep = two jumps (left front, then right front), 1.5 s per jump: bottom 0-0.2, drive 0.2-0.55,
// flight 0.55-0.85, absorb 0.85-1.25, bottom 1.25-1.5. Facing +Z, head +Y, body left +X.
// Feet are floor feet: the toe point of each foot is the authored position (it stays put while the heel lifts or lowers); `lift`
// is computed so a leg never goes past 175 deg (straight at take-off) and, in the air, tucks to the authored knee angle.
import { build, keys, sg, r4 } from './_home-armfix-r1.mjs';
import { TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const fps = 30, J = 1.5, duration = 4 * J, FX = 0.10;
// bottom 0.57 (r5 0.524 put the back shin 32 mm off the floor and the front knee at 64-69 deg; 0.57 = back knee a few cm up, front ~80)
// take-off 1.01: both legs reach 175 deg on the balls of the feet (round 1: 0.985 left the knees at 143-149)
const PB = 0.585, PT = 1.01;
// h-reverse-lunge-r5 bottom ankles (front 0, back -0.618 on the ball, pitch 60) shifted +0.24 m so the pelvis sits at z = 0; toe joint = ankle + toeDz
// front ankle moved 5 cm further forward (0.29) so the front shin stands about vertical at the bottom (round 2: front knee 76 deg)
const TOE_F = 0.47, TOE_B = -0.288;
const u = t => ((t % J) + J) % J;
const jumpIx = t => Math.floor((((t % duration) + duration) % duration) / J);
// side in front at the START of each jump: right on jumps 1 and 3 (they land left-front), left on jumps 2 and 4
const frontAtStart = t => (jumpIx(t) % 2 === 0 ? 'right' : 'left');
// r14fix: pitchA / pitchB hold their last value to the end of the jump (keys() wraps to the first key at J, which flipped both feet
// across the bottom hold and left a 175 mm jump at every jump boundary, loop seam included).
const K = pts => { const f = keys(pts, J); return t => f(u(t)); };
const sw = K([[0, 0], [0.55, 0], [0.85, 1], [J - 1e-3, 1]]);                       // 0 = start stance, 1 = switched
const py = K([[0, PB], [0.2, PB], [0.55, PT], [0.70, PT + 0.09], [0.85, 0.965], [1.25, PB]]);
const lean = K([[0, 11], [0.2, 11], [0.55, 5], [0.85, 5], [1.25, 11]]);
// foot that is in front at the start of the jump: flat -> onto the ball at the drive -> pointed in the air -> lands as the back foot
const pitchA = K([[0, 0], [0.2, 0], [0.55, 32], [0.70, 45], [0.85, 52], [1.25, 60], [J - 1e-3, 60]]);
// foot that is behind at the start: on the ball (60) -> pointed -> lands on the ball in front -> heel down
const pitchB = K([[0, 60], [0.25, 60], [0.55, 55], [0.70, 35], [0.85, 18], [1.05, 0], [J - 1e-3, 0]]);
const kneeTuck = K([[0, 175], [0.55, 175], [0.70, 128], [0.85, 166], [1.0, 175]]);
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] };
const pelvis = t => [0, py(t), 0];
// ball-of-foot (toe joint) 0.18 m ahead of the ankle at ankle height: it stays in place while the heel lifts (round 4: 5 cm slide)
const toeDz = p => 0.18 * Math.cos(p * Math.PI / 180);
// ankle height of a floor foot at pitch p (0..60 deg, 5 deg steps), measured from round-3 frames (ankle y - lift) for this model
const AH = [0.084, 0.1021, 0.12, 0.1376, 0.1542, 0.1696, 0.1838, 0.1967, 0.208, 0.2177, 0.2258, 0.2322, 0.2367];
const ankleH = p => { const x = Math.min(59.999, Math.max(0, p)) / 5, i = Math.floor(x); return AH[i] + (AH[i + 1] - AH[i]) * (x - i); };
function footState(s, t) {
  const A = frontAtStart(t) === s, w = sw(t);
  const toe = A ? TOE_F + (TOE_B - TOE_F) * w : TOE_B + (TOE_F - TOE_B) * w;
  const p = A ? pitchA(t) : pitchB(t);
  const az = toe - toeDz(p);
  const H = bodyX(pelvis(t), hipsAt(t)).hip(s);
  const dxz = Math.hypot(sg(s) * FX - H[0], az - H[2]);
  const R = reach(TH, SH, Math.min(173.5, kneeTuck(t)));
  const lift = Math.max(0, H[1] - Math.sqrt(Math.max(0, R * R - dxz * dxz)) - ankleH(p));
  return { az, p, lift };
}
const foot = s => ({ mode: 'floor', at: t => r4([sg(s) * FX, footState(s, t).az]), heading: sg(s) * 3,
  pitch: t => +footState(s, t).p.toFixed(3), lift: t => +footState(s, t).lift.toFixed(4), poleLow: [sg(s) * 0.12, 0.5, 1] });
const hipHand = s => ({ mode: 'free', frame: 'hips', palmAt: [sg(s) * 0.152, 1.108970171859, 0.033045798312], finger: [-sg(s) * 0.05, -0.35, 0.94], normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.6, 1.1, -0.35] });
const depth = t => (PT - py(t)) / (PT - PB);
const P = build(duration, {
  pelvis: t => r4(pelvis(t)), hips,
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hipHand('left'), right: hipHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { down: t => Math.max(0, Math.min(1, depth(t))), air: t => (footState('left', t).lift > 1e-4 && footState('right', t).lift > 1e-4 ? 1 : 0) });
export default {
  id: 'h-jump-lunge', name: '弓步跳', nameEn: 'Jump Lunge',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: P.base, deltas: P.deltas },
  timeline: { duration, tracks: P.tracks },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [1, 0.15, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, at: 0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 860, cx: 512, cy: 515 }, props: [], stillAt: 0,
  keyFrames: [0, 0.55, 0.7, 1.25],
  qa: { pins: [], straight: [], allowContact: ['handR|torso', 'forearmR|torso', 'handL|torso', 'forearmL|torso', 'thighL|shinL', 'thighR|shinR'] },
};
