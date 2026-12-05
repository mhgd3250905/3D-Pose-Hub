// h-db-upright-row 哑铃直立划船 (dumbbell upright row, two light dumbbells) · fitness-b7 (Hark, 2026-12-04, branch qua/fitness-b7-hark).
// Standing tall, a dumbbell in each hand, overhand (palms toward the body, handles across), arms hanging straight in front of the thighs,
// hands about shoulder-width apart. 1) Pull both dumbbells up along the front of the body, the elbows leading out to the sides and up;
// 2) stop with the hands just below the chest, elbows a little higher than the hands, upper arms about level (elbows below shoulder
// height); 3) hold 0.5 s; 4) lower the same way until the elbows are straight again. Trunk upright (no lean back), head and neck
// neutral, wrists neutral on the handles. 2 reps in 10 s: 0.5 s still, 1.4 s up, 0.5 s hold, 1.9 s down, 0.7 s still per 5 s rep.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver; trunk, pelvis and feet still,
// head rigid with the chest. Body, feet and the two-dumbbell set-up are those of h-db-cuban-press (fitness-b5) / h-db-arnold-press
// (fitness-b6): recipe hands native, v5.grip right + v5.grip2 left, a spec dumbbell on each hand's grip channel (plate 40 mm, 0.30 m).
// Arm, in rest (= chest) coordinates, from the pull progress r (0..1):
//   upper arm a: abducted A0 -> ATOP in a plane tilted forward PHI0 -> PHTOP;
//   forearm F: slerp from the straight hanging arm (F = a, elbow 180) to the top forearm, which points from the elbow to the top wrist
//              WTOP (hands in front of the lower chest, YD below the elbow, ZW in front);
//   palm n: toward the body, turned NT deg toward the midline (still overhand), made perpendicular to F; the hand's finger axis
//           goes DEV of the way from F toward the palm-plane direction that keeps the handle level, so the dumbbells tilt about half
//           as much as the forearms (in-plane deviation only, no wrist flexion / extension).
// Hand bone frame from F and n as h-db-cuban-press (right local -X -> finger axis, left local +X -> finger axis, local -Y -> n).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.11, FZ: 0.035, A0: 2, PHI0: 20, ATOP: 76, PHTOP: 18, YD: 0.09, ZW: 0.16, NT: 20, DEV: 0.5, DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
export const rOf = t => { t = ((t % REP) + REP) % REP; return t < 2.15 ? seg(t, 0.5, 1.9) : 1 - seg(t, 2.4, 4.3); };
const D2R = Math.PI / 180;
const rotX = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const upper = (g, al, ph) => rotX([g * Math.sin(al * D2R), -Math.cos(al * D2R), 0], -ph);
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// top forearm: from the top elbow to the wrist YD lower and at z = ZW, on the FA sphere (medial side)
function topF(s) {
  const g = sg(s), S = REST.shoulder(s), a = upper(g, CAL.ATOP, CAL.PHTOP), E = add(S, mul(a, UA));
  const dz = CAL.ZW - E[2], dx = Math.sqrt(FA * FA - CAL.YD * CAL.YD - dz * dz);
  return nrm([-g * dx, -CAL.YD, dz]);
}
const FTOP = { left: topF('left'), right: topF('right') };
function arm(t, s) {
  const g = sg(s), r = rOf(t);
  const a = upper(g, CAL.A0 + (CAL.ATOP - CAL.A0) * r, CAL.PHI0 + (CAL.PHTOP - CAL.PHI0) * r);
  const F = slerpV(upper(g, CAL.A0, CAL.PHI0), FTOP[s], r);
  const n0 = [-g * Math.sin(CAL.NT * D2R), 0, -Math.cos(CAL.NT * D2R)];
  const n = nrm(sub(n0, mul(F, dot(n0, F))));
  // hand finger axis: DEV of the way from the forearm toward the palm-plane direction that keeps the handle level (radial/ulnar only)
  const dn = sub([0, -1, 0], mul(n, -n[1])), d = slerpV(F, dn, CAL.DEV);
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  // elbow pole: away from the forearm, perpendicular to the upper arm; near-straight arm: out and back
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm([g, 0, -0.6]), 0.3));
  const xL = s === 'left' ? d : mul(d, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [[[1, 0, 0], 0]], pole: r4([sg(s) * 0.13, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { pull: rOf });
export const probe = { rOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-upright-row', name: '哑铃直立划船', nameEn: 'Dumbbell Upright Row',
  sourceBatch: 'fitness-b7',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'pull', pulseBase: 0.35 },
  camera: { dir: [-0.42, 0.1, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.3, 1.2, 2.0, 3.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
