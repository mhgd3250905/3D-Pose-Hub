// h-db-standing-alternating-front-raise 站姿哑铃交替前平举 (standing alternating dumbbell front raise) · fitness-b11 (Hark, 2026-12-04,
// branch qua/fitness-b11-hark). Stand tall, feet hip-width, a dumbbell in each hand resting in front of the thighs, palms back. Raise
// the right arm straight forward (elbow soft) to shoulder height, pause, lower; then the left. Trunk does not sway, head and neck in line.
// 8 s loop = right then left, 4 s each: still 0-0.4 s, up 0.4-1.6 s, hold 1.6-2.1 s, down 2.1-3.5 s, still 3.5-4.0 s; t = 0 = 8 s.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Base h-db-front-raise (same
// motion, both arms there); standing body as h-towel-overhead-side-bend (fitness-b10). Arm: upper arm slerps from hanging in front
// of the thigh (AF forward, AI in) to level in front (TO out), forearm bent ELB deg with the elbow pit turning from forward (hanging)
// to up (level), palm from back to down (overhand). Dumbbells: v5.grip right + v5.grip2 left (two-dumbbell set-up).
// Round 2: round 1 (hanging 10 deg forward, elbow pit turning forward -> up) read V5 pinch 0.842 at the top (V5 elbow pit 86 deg off)
// and the hands / dumbbells 13 / 29 mm into the thighs: pit now turns forward -> toward the midline, hanging 18 deg forward, 3 deg out:
// V5 pinch 0.851 (hub 0.992), hands 0 mm into the thighs, dumbbell-body clearance 27 mm.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { D2R, armOf, handOf, GRIP, dbProp, slerpV, nrm } from './_fb11h-raise.mjs';

const DUR = 8, SIDE = 4;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, AF: 18, AI: -3, TO: 6, TY: 0, ELB: 6, ETW: 0 };
export const rOf = (t, s) => { const u = ((t % DUR) + DUR) % DUR, x = u - (s === 'right' ? 0 : SIDE); if (x < 0 || x >= SIDE) return 0;
  return x < 2.1 ? win(x, 0.4, 1.6) : 1 - win(x, 2.1, 3.5); };
export function armF(r, s, c = CAL) {
  const g = sg(s);
  const a0 = nrm([-g * Math.sin(c.AI * D2R), -1, Math.tan(c.AF * D2R)]);
  const aT = nrm([g * Math.sin(c.TO * D2R), Math.sin(c.TY * D2R), 1]);
  const a = slerpV(a0, aT, r), pit = slerpV([0, 0, 1], [-g, 0, 0.0001], r), palm = slerpV([0, 0.0001, -1], [0, -1, 0], r);
  return armOf(s, a, pit, palm, c.ELB);
}
const hand = s => handOf(s, t => armF(rOf(t, s), s), { elbowTwist: t => +(sg(s) * CAL.ETW * rOf(t, s)).toFixed(3) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [], pole: r4([sg(s) * 0.12, CAL.PY - 0.05, 0.9]) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004], hips: { up: [0, 1, 0], front: [0, 0, 1] }, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: t => Math.max(rOf(t, 'left'), rOf(t, 'right')) });
export const probe = { rOf, armF };
export default {
  id: 'h-db-standing-alternating-front-raise', name: '站姿哑铃交替前平举', nameEn: 'Standing Alternating Dumbbell Front Raise',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'chest'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [-1, 0.12, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.2, 1.8, 5.8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
