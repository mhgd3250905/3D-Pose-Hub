// h-db-horse-stance-lateral-raise 马步双哑铃侧平举 (horse stance dumbbell lateral raise) · fitness-b11 (Hark, 2026-12-04, branch
// qua/fitness-b11-hark). Hold a wide horse stance. A dumbbell in each hand hanging at the sides, a little in front of the body, palms
// in. With straight arms (elbows soft) raise both dumbbells out to the sides up to shoulder height, pause, lower. Stance, hips and
// trunk stay still, head and neck in line.
// 8 s loop = 2 reps of 4 s: still 0-0.4 s, up 0.4-1.6 s, hold 1.6-2.1 s, down 2.1-3.5 s, still 3.5-4.0 s; t = 0 = 8 s (loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Stance: the horse stance built in
// h-horse-stance-punch (fitness-b10; constants in drill-anim/specs/_fb11h-raise.mjs; no standalone h-horse-stance base exists).
// Arms as h-db-lateral: upper arm slerps from hanging (A0 out, AF forward) to level (TF forward of pure side), forearm bent ELB deg with
// the elbow pit forward, palms from in (hanging) to down (top). Dumbbells: the two-dumbbell set-up (v5.grip right + v5.grip2 left).
// Round 2: round 1 (hanging 14 deg out, 22 deg forward) read V5 pinch 0.852 but the dumbbells 29 mm into the thighs (horse-stance
// thighs run forward and out under the hands): hanging 24 deg out, 15 deg forward -> dumbbell-body clearance 49 mm, V5 0.852.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, sg, r4 } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { D2R, horsePelvis, horseHips, horseFoot, armOf, handOf, GRIP, dbProp, slerpV, nrm } from './_fb11h-raise.mjs';

const DUR = 8, REP = 4;
export const CAL = { A0: 24, AF: 15, TF: 12, TY: 0, ELB: 7, ETW: 0 };
export const rOf = t => { const x = ((t % REP) + REP) % REP; return x < 2.1 ? win(x, 0.4, 1.6) : 1 - win(x, 2.1, 3.5); };
export function armL(r, s, c = CAL) {
  const g = sg(s);
  const a0 = nrm([g * Math.sin(c.A0 * D2R), -1, Math.tan(c.AF * D2R)]);
  const aT = nrm([g * Math.cos(c.TF * D2R), Math.sin(c.TY * D2R), Math.sin(c.TF * D2R)]);
  const a = slerpV(a0, aT, r), palm = slerpV([-g, 0, 0.0001], [0, -1, 0], r);
  return armOf(s, a, [0, 0, 1], palm, c.ELB);
}
const hand = s => handOf(s, t => armL(rOf(t), s), { elbowTwist: t => +(sg(s) * CAL.ETW * rOf(t)).toFixed(3) });
const P = build(DUR, {
  pelvis: horsePelvis(), hips: horseHips, chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: horseFoot('left'), right: horseFoot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: rOf });
export const probe = { rOf, armL };
export default {
  id: 'h-db-horse-stance-lateral-raise', name: '马步双哑铃侧平举', nameEn: 'Horse Stance Dumbbell Lateral Raise',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'quadriceps', 'adductors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [-0.3, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.2, 1.8, 2.8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
