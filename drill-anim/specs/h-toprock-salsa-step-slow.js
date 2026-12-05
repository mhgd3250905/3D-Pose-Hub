// h-toprock-salsa-step-slow Breaking 萨尔萨步慢练（不跳）(Slow Salsa Step, Toprock, No Hop) · fitness-b6 (2026-12-04, sandbox draft).
// Same style as h-toprock-indian-step-slow (b5). Stand feet about shoulder width, knees soft, forearms crossed in front of the chest.
// 4 counts per side, no hop, the feet always change one at a time (one foot is down before the other leaves):
//   1 the right foot does a small low kick forward (toes no higher than mid-shin);  2 the right foot comes back down on the centre line,
//     then the left foot lifts and the hips twist to the right;  3 the left foot steps out to the left side, hips come back square,
//     arms open;  4 back to the start (right foot home, then left foot home), arms cross.  Counts 5-8 mirror it (left kick).
// Frame: head +Y, front +Z, body left +X. Feet as in b5: ball point B, pitch p (toes down), heading; ankle = B - L cos(p) * forward,
// so the ball never slides while the heel peels up or settles. Pelvis follows the supporting foot (a share of it), chest turns back
// half of the hip twist. Loop 8 s, 1 s per count.
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 8, L = 0.14;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const sgn = s => (s === 'left' ? 1 : -1);
const HOME = s => [sgn(s) * 0.15 + sgn(s) * L * Math.sin(8 * DEG), L * Math.cos(8 * DEG)];
// moves of the LEAD foot (right on counts 1-4) and the OTHER foot, in lead-side coordinates (x mirrored for the left lead)
// [t0, t1, to-ball [x, z] (x sign: + = toward the lead side), heading, peak lift, pitch at t1, liftShape]
const LEAD = [
  [0.05, 0.85, [0.11, 0.66], 0, 0.075, 32, 'up'],   // low kick forward, stays up
  [1.00, 1.60, [0.02, 0.15], 0, 0.075, 0, 'down'],  // comes down on the centre line
  [3.00, 3.45, null, 8, 0.04, 0, 'arc'],           // home
];
const OTHER = [
  [1.70, 2.60, [-0.33, 0.12], -10, 0.06, 0, 'arc'], // steps out to its own side
  [3.50, 3.95, null, 8, 0.04, 0, 'arc'],            // home
];
function track(moves, home, t) {   // returns {B, h, p, lift}
  let B = home.slice(), h = 8, p = 0, lift = 0;
  for (const [t0, t1, to, hd, pk, pe, sh] of moves) {
    const T = to ? to : home;
    if (t < t0) break;
    const u = Math.min(1, (t - t0) / (t1 - t0)), e = ss(u);
    const B0 = B;
    B = [B0[0] + (T[0] - B0[0]) * e, B0[1] + (T[1] - B0[1]) * e];
    const h0 = h; h = h0 + (hd - h0) * e;
    const p0 = p;
    if (sh === 'up') { lift = pk * ss(u / 0.9); p = p0 + (pe - p0) * e; }
    else if (sh === 'down') { lift = pk * (1 - ss(u / 0.95)); p = pe + (p0 - pe) * (1 - e); }
    else { lift = pk * Math.sin(Math.PI * u) ** 2; p = 22 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 2 * (u < 0.5 ? 1 : 1 - ss((u - 0.5) * 2)); }
    if (u < 1) break;
  }
  return { B, h, p, lift };
}
// foot state for side s at time t: lead side for 0-4 s is right, 4-8 s left
function st(s, t) {
  t = ((t % DUR) + DUR) % DUR;
  const lead = t < 4 ? 'right' : 'left', lt = t % 4, m = sgn(lead);
  const home = HOME(s);   // lead coords: x_lead = x_world * m (+ = toward the lead foot's inside / the other foot's side)
  const toLead = P => [P[0] * m, P[1]], toWorld = P => [P[0] * m, P[1]];
  const r = track(s === lead ? LEAD.map(v => v.slice()) : OTHER, toLead(home), lt);
  // headings: + = toes out for that foot
  return { B: toWorld(r.B), h: sgn(s) * r.h, p: r.p, lift: r.lift };
}
const footAt = (s, t) => { const q = st(s, t), p = q.p * DEG, h = q.h * DEG;
  return r4([q.B[0] - L * Math.cos(p) * Math.sin(h), q.B[1] - L * Math.cos(p) * Math.cos(h)]); };
const kneePole = s => t => { const a = footAt(s, t), h = st(s, t).h * DEG; return r4([a[0] + Math.sin(h) * 0.9, 0.5, a[1] + Math.cos(h) * 0.9]); };
const foot = s => ({ mode: 'floor', at: t => footAt(s, t), heading: t => +st(s, t).h.toFixed(3), pitch: t => +st(s, t).p.toFixed(3),
  lift: t => +st(s, t).lift.toFixed(4), pole: kneePole(s) });
// support weight: foot counts as support when on the floor
const sup = (s, t) => 1 - ss(st(s, t).lift / 0.012);
const pelvis = t => { const wl = sup('left', t) + 1e-3, wr = sup('right', t) + 1e-3, bl = st('left', t).B, br = st('right', t).B;
  const cx = (wl * bl[0] + wr * br[0]) / (wl + wr), mid = (bl[0] + br[0]) / 2, x = mid + 0.45 * (cx - mid);
  const cz = (wl * bl[1] + wr * br[1]) / (wl + wr) - 0.10;
  const air = Math.max(st('left', t).lift, st('right', t).lift);
  const kick = Math.max(...['left', 'right'].map(s => st(s, t).B[1] > 0.3 ? ss((st(s, t).B[1] - 0.3) / 0.3) : 0));
  return r4([x, 0.94 - 0.12 * air - 0.02 * kick, 0.03 + 0.4 * (cz - 0.03) - 0.04 * kick]); };
// hip twist: toward the lead side's opposite... count 2 (other foot lifts) hips twist toward the lead side (right on counts 1-4)
const tw = keys([[0, 0], [1.6, 0], [2.2, 1], [2.4, 1], [3.0, 0], [4, 0], [5.6, 0], [6.2, -1], [6.4, -1], [7.0, 0]], DUR);
const yaw = t => -14 * tw(t);
const arm = keys([[0, 0], [2.0, 0], [2.6, 1], [3.0, 1], [3.8, 0], [4, 0], [6.0, 0], [6.6, 1], [7.0, 1], [7.8, 0]], DUR);
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const WX = { right: [0.01, 1.14, 0.27], left: [-0.01, 1.23, 0.25] };
const WO = { right: [-0.50, 1.13, 0.20], left: [0.50, 1.13, 0.20] };
const FX = s => [-sgn(s), 0.05, 0.15], FO = s => [sgn(s) * 0.75, 0.35, 0.45];
const NX = () => [0, -0.2, -1], NO = s => [-sgn(s) * 0.25, -0.1, 1];
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(lerp(WX[s], WO[s], arm(t))), finger: t => r4(nrm(lerp(FX(s), FO(s), arm(t)))),
  normal: t => r4(nrm(lerp(NX(s), NO(s), arm(t)))),
  poleUp: t => r4(lerp([sgn(s) * 0.48, s === 'left' ? 1.2 : 1.1, 0.16], [sgn(s) * 0.45, 0.95, -0.15], arm(t))) });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], 3]] },
  chest: { waist: [[[0, 1, 0], t => -0.5 * yaw(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: t => Math.max(st('left', t).lift, st('right', t).lift) / 0.1 });
export default {
  id: 'h-toprock-salsa-step-slow', name: 'Breaking 萨尔萨步慢练（不跳）', nameEn: 'Slow Salsa Step (Toprock, No Hop)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.55, 0.18, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 0.6, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['glute-med', 'abs'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 0.85, keyFrames: [0.85, 1.6, 2.4, 2.8],
  qa: { pins: [], allowContact: [] },
};
