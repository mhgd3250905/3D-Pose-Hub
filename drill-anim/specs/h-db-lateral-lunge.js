// h-db-lateral-lunge 高脚杯持铃侧弓步 (goblet dumbbell lateral lunge) · fitness-b12 (Hark, 2026-12-04, branch qua/fitness-b12-hark).
// Stand tall, both hands holding one dumbbell upright at the chest (goblet: palms up under the top head, elbows down). Step out to
// the side, bend that knee and sit the hips back while the other leg stays straight, then push back up and bring the foot in.
// Right side first, then left. Head and neck in line with the trunk.
// 8 s loop = right 0-4 s, left 4-8 s; per side: still 0-0.3, step out 0.3-1.0, down 1.0-2.0, hold 2.0-2.5, up 2.5-3.3,
// step in 3.3-3.9, still 3.9-4.0; t = 0 = 8 s (loop closes).
// Closed form, no solver. Feet: free world ankles (stand +-SX; the stepping ankle travels out to +-(SX + SW) on a LIFT arc), toes
// TOE deg out, knee poles over the toes. Pelvis: the straight (planted) leg is held at KS deg; the pelvis x is solved so the
// lunging knee reads KS -> KB with the lunge; hips move back ZB * d and hinge H0 -> H1 deg; the chest turns back WB * d deg so the
// trunk stays tall. Arms: two-bone chains to fixed wrist points in chest coordinates (goblet), elbows toward POLE.
// Dumbbell = a world-level 'follow' prop centred on the two hands (upright).
// Round 2: round 1 (wrists 0.215 m in front of the chest, elbows out, 94 deg) read V5 elbow pinch 0.756 and the forearms touched
// (22 mm): wrists now 0.34 m forward, 0.06 m apart, elbows pointing down (elbow ~127 deg).
import { build } from './_home-armfix-r1.mjs';
import { win, bisect } from './_fb3h-body.mjs';
import { handOf } from './_fb11h-raise.mjs';
import { ANK_Y, kneeDeg, hipsOf, pelvisYFor, armTo, REST, sg, r4, bodyX } from './_fb12h.mjs';

const DUR = 8, HALF = 4;
export const CAL = { SX: 0.10, SW: 0.62, LIFT: 0.05, TOE: 8, KS: 175, KB: 105, H0: 3, H1: 30, WB: 10, ZB: 0.09,
  WX: 0.06, WY: 1.14, WZ: 0.34, PX: 0.15, PY: 0.6, PZ: 0.2 };
const ph = t => ((t % DUR) + DUR) % DUR, sideOf = t => ph(t) < HALF ? 'right' : 'left', x4 = t => ph(t) % HALF;
export const uOf = t => { const x = x4(t); return x < 2 ? win(x, 0.3, 1.0) : 1 - win(x, 3.3, 3.9); };
export const dOf = t => { const x = x4(t); return x < 2.25 ? win(x, 1.0, 2.0) : 1 - win(x, 2.5, 3.3); };
const liftOf = t => { const x = x4(t); const p = x < 2 ? (x - 0.3) / 0.7 : (x - 3.3) / 0.6; return p > 0 && p < 1 ? CAL.LIFT * Math.sin(Math.PI * p) : 0; };
const ankAt = (s, side, u, lift) => [sg(s) * (CAL.SX + (s === side ? CAL.SW * u : 0)), ANK_Y + (s === side ? lift : 0), 0.02];
export const hingeOf = d => CAL.H0 + (CAL.H1 - CAL.H0) * d;
// pelvis with the planted leg at KS and the lunging leg at knee k (both ankles given)
function pelvisSolve(side, d, k) {
  const o = side === 'right' ? 'left' : 'right', z = REST.pelvis[2] - CAL.ZB * d, h = hipsOf(hingeOf(d));
  const Ao = ankAt(o, side, 0, 0), As = ankAt(side, side, 1, 0);
  const yAt = x => pelvisYFor(x, z, h, o, Ao, CAL.KS);
  const x = bisect(x => kneeDeg(bodyX([x, yAt(x), z], h).hip(side), As) - k, -sg(side) * 0.05, sg(side) * 0.6);
  return [x, yAt(x), z];
}
const STAND = (() => { const h = hipsOf(CAL.H0); return [0, pelvisYFor(0, REST.pelvis[2], h, 'left', ankAt('left', 'right', 0, 0), CAL.KS), REST.pelvis[2]]; })();
const WIDE = { right: pelvisSolve('right', 0, CAL.KS), left: pelvisSolve('left', 0, CAL.KS) };
export const pelvisOf = t => { const side = sideOf(t), u = uOf(t), d = dOf(t);
  if (d <= 1e-6) { const e = win(u, 0, 0.75); return r4(STAND.map((v, i) => v + (WIDE[side][i] - v) * e)); }
  return r4(pelvisSolve(side, d, CAL.KS + (CAL.KB - CAL.KS) * d)); };
export const armL = s => armTo(s, [sg(s) * CAL.WX, CAL.WY, CAL.WZ], [sg(s) * CAL.PX, CAL.PY, CAL.PZ], [-sg(s) * 0.3, 1, 0]);
const hand = s => handOf(s, () => armL(s));
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(ankAt(s, sideOf(t), uOf(t), liftOf(t))), rot: [[[0, 1, 0], sg(s) * CAL.TOE]],
  pole: t => { const A = ankAt(s, sideOf(t), uOf(t), 0); return r4([A[0] + sg(s) * 0.12, 0.5, 1.0]); } });
const P = build(DUR, {
  pelvis: pelvisOf, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +hingeOf(dOf(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], t => +(-CAL.WB * dOf(t)).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { down: dOf, step: uOf });
export const probe = { uOf, dOf, pelvisOf, armL, hingeOf };
export default {
  id: 'h-db-lateral-lunge', name: '高脚杯持铃侧弓步', nameEn: 'Goblet Dumbbell Lateral Lunge',
  sourceBatch: 'fitness-b12',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'adductors'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.3, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.2,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.040, follow: [{ bone: 'leftHand' }, { bone: 'rightHand' }], offset: [0, -0.10, 0.07], rot: [[[0, 0, 1], 90]] }],
  keyFrames: [0.2, 2.2, 6.2],
  qa: { pins: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
