// h-cross-jack 交叉开合跳 (Cross Jack) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Jumping-jack rhythm and hop mechanics of h-jumping-jack (one small hop per beat, soft knees on landing). Instead of arms down /
// overhead, the arms swing between wide open (out to the sides, a little above shoulder height) and crossed in front of the chest
// (palms down, one forearm over the other). The feet hop between wide open and crossed: one foot lands in front of the other on the
// far side of the midline. The front foot (and the top arm) alternates every close: left in front, then right in front.
// Loop 6 s, two reps; one rep = open / close left-front / open / close right-front (beat 0.75 s, 3 s per rep).
import { armDir, build, keys, sg, norm, lerp } from './_home-armfix-r1.mjs';
const fps = 30, beat = 0.75, rep = 4 * beat, duration = 2 * rep;
const liftOff = 7 / fps, contact = 14 / fps;
const phase = t => ((t % beat) + beat) % beat;
function clearance(t) { const u = phase(t) - liftOff; return u > 0 && u < contact - liftOff ? 0.5 * 9.81 * u * (contact - liftOff - u) : 0; }
// crossed (left in front) around t=0, open ~0.5-1.0 s, crossed (right in front) ~1.2-1.7 s, open ~2.0-2.5 s
const spread = keys([[0, 0], [liftOff, 0], [contact, 1], [beat + liftOff, 1], [beat + contact, 0],
  [2 * beat + liftOff, 0], [2 * beat + contact, 1], [3 * beat + liftOff, 1], [3 * beat + contact, 0]], rep);
const arm = keys([[0, 0], [0.08, 0], [contact + 0.08, 1], [beat, 1], [beat + contact + 0.08, 0],
  [2 * beat + 0.08, 0], [2 * beat + contact + 0.08, 1], [3 * beat, 1], [3 * beat + contact + 0.08, 0]], rep);
const leftFront = t => { const x = ((t % rep) + rep) % rep; return x < 0.70 || x >= 2.20; };   // switches mid-way through the open hold   // which side is in front at the current/next close
const kneeAngle = keys([[0, 152], [liftOff, 169], [0.35, 160], [contact, 154], [0.62, 142]], beat);
const pitch = keys([[0, 0], [0.09, 0], [liftOff, 14], [contact, 10], [0.62, 0]], beat);
const front = (s, t) => (s === 'left') === leftFront(t);
// arm direction: open = psi 100 (out to the side, just above the shoulder); crossed = forward at chest height, past the midline
const openDir = s => armDir(s, 9, 100);
const crossDir = (s, top) => armDir(s, top ? 84 : 70, -33);
const dirAt = (s, t) => norm(lerp(crossDir(s, front(s, t)), openDir(s), arm(t)));
const AR = 0.4839;   // near full reach: elbows straight
const hand = s => ({
  mode: 'free', frame: 'chest',
  wrist: t => { const d = dirAt(s, t); const S = [sg(s) * 0.187907, 1.370247, -0.004196]; return [S[0] + d[0] * AR, S[1] + d[1] * AR, S[2] + d[2] * AR]; },
  finger: t => dirAt(s, t),
  normal: [0, -1, 0],
  poleUp: t => [sg(s) * 0.3, 0.2 + 0.8 * arm(t), -0.6 - 0.3 * arm(t)],
});
// feet: open = 0.31 m out; crossed = 1.5 cm past the midline, front foot 7.5 cm ahead, back foot 13.5 cm behind (split centred under the pelvis)
const foot = s => ({
  mode: 'floor',
  at: t => { const w = spread(t), f = front(s, t) ? 1 : -1; return [sg(s) * (-0.015 + 0.325 * w), (1 - w) * (f > 0 ? 0.075 : -0.135) + 0.0015 * pitch(t)]; },
  heading: s === 'left' ? 5 : -5, pitch, lift: clearance,
  pole: t => [sg(s) * (0.10 + 0.22 * spread(t) + (front(s, t) ? 0 : 0.25 * (1 - spread(t)))), 0.48, 0.75],   // back knee turns out so it passes behind the front calf
});
const A = build(duration, {
  pelvis: t => [0, 0.83 + clearance(t), -0.024], hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['leftLeg', 'rightLeg'].map(limb => ({ type: 'reach', limb, angle: kneeAngle, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { open: spread });
export default {
  id: 'h-cross-jack', name: '交叉开合跳', nameEn: 'Cross Jack',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: A.base, deltas: A.deltas },
  timeline: { duration, tracks: A.tracks },
  highlight: { groups: ['calves', 'hip-abductors', 'adductors', 'deltoids', 'chest'], side: 'both', pulseTrack: 'open', pulseBase: 0.35 },
  camera: { dir: [0.20, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, at: 0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0,
  keyFrames: [0, 0.7, 1.45, 2.2],
  qa: { pins: [], straight: [], allowContact: ['forearmL|forearmR', 'handL|forearmR', 'handR|forearmL'] },
};
