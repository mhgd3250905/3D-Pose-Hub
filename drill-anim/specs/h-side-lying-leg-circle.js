// h-side-lying-leg-circle 侧卧单腿画圈 (side-lying straight-leg circles, bodyweight) · fitness-b6 (Hark, 2026-12-04, branch qua/fitness-b6-hark).
// Lying on the left side on the mat, body long, hips stacked, bottom (left) leg straight on the mat. The bottom arm is the head
// rest: upper arm on the mat overhead, elbow on the mat in front of the face, head resting on the bottom hand (palm up under the
// side of the head). The top (right) hand is on the mat in front of the chest, palm down. The top leg, knee straight, lifts to hip
// height (leg parallel to the mat) and draws small circles with the foot: 4 forward (front -> up -> back -> down) then 4 reverse,
// then lowers. The pelvis does not roll front or back (pelvis, trunk, head and both arms are static by construction; only the top
// leg moves). Neck neutral: the head is rigid with the chest. 12 s loop: 0.5-1.5 s lift, 1.5-6.3 s 4 forward circles,
// 6.3-11.1 s 4 reverse circles, 11.1-11.9 s lower.
// Body: the side-lying set-up of h-side-lying-oblique-v-up at u = 0 (pelvis PY, TILT; bottom leg KBOT; same frame: head +X, up +Y,
// front +Z, body left = -Y). Base reference t-side-lying-straight-leg-abduction (top leg straight, toes forward).
// Bottom hand: world wrist WB under the side of the head, palm up (normal +Y), fingers back and a little toward the crown; the elbow
// is the point of the circle {|E - S| = UA, |E - W| = FA, y = EY} in front of the face (elbow on the mat), so the upper arm and
// elbow rest on the mat. A touch solve pulls the palm onto the head (clear 1.5 mm).
// Top leg: ankle on the sphere |A - hip| = LTOP (knee KTOP). Circle centre: leg parallel to the mat (ankle at the top-hip height),
// radius R at the ankle in the plane across the leg; the lift moves the ankle from its stacked rest point to the bottom of the circle.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { TH, SH, UA, FA, add, sub, mul, nrm, ez, bodyX, reach } from './_fb3h-body.mjs';

const DUR = 12, D2R = Math.PI / 180;
export const CAL = { PY: 0.1782, TILT: 9.5, ANK0: 0.083, ANKSTACK: 0.088, KTOP: 177, KBOT: 177, R: 0.06, UPC: 0.03, FWD: 0.0,
  WB: [0.665, 0.180, 0.025], FB: [-0.35, 0, -1], EY: 0.032, RH: [0.30, 0.235], RF: [0.45, 0.89] };
const HIPS = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TILT]] };
const P0 = [0, CAL.PY, 0];
const X0 = bodyX(P0, HIPS, []);
const A0 = X0.low([0, 0.089, 0.0]), HB = X0.hip('left'), HT = X0.hip('right');
const LBOT = reach(TH, SH, CAL.KBOT), LTOP = reach(TH, SH, CAL.KTOP);
const ankB = (() => { const dy = CAL.ANK0 - HB[1], dz = A0[2] - HB[2]; return [HB[0] - Math.sqrt(LBOT * LBOT - dy * dy - dz * dz), CAL.ANK0, A0[2]]; })();
const ankRest = (() => { const y = CAL.ANK0 + CAL.ANKSTACK, dy = y - HT[1], dz = A0[2] - HT[2]; return [HT[0] - Math.sqrt(LTOP * LTOP - dy * dy - dz * dz), y, A0[2]]; })();
const onSphere = p => add(HT, mul(nrm(sub(p, HT)), LTOP));
const C = [HT[0] - LTOP, HT[1] + CAL.UPC, HT[2] + CAL.FWD];          // circle centre: leg parallel to the mat, raised UPC so the circle bottom clears the rest point
const circ = th => onSphere(add(C, [0, -CAL.R * Math.cos(th), CAL.R * Math.sin(th)]));   // th 0 = bottom, + = forward first
const lift = t => ez((t - 0.5) / 1.0) * (1 - ez((t - 11.1) / 0.8));
const theta = t => t < 6.3 ? 8 * Math.PI * ez((t - 1.5) / 4.8) : 8 * Math.PI * (1 - ez((t - 6.3) / 4.8));
const ankTop = t => { const k = lift(t), c = circ(theta(t)); return k >= 1 ? c : onSphere(add(mul(ankRest, 1 - k), mul(c, k))); };
// bottom (left) arm: head on the hand, elbow on the mat in front of the face
const SB = X0.shoulder('left'), WB = CAL.WB;
const ELB = (() => { const r1 = Math.sqrt(UA * UA - (SB[1] - CAL.EY) ** 2), r2 = Math.sqrt(FA * FA - (WB[1] - CAL.EY) ** 2);
  const dx = WB[0] - SB[0], dz = WB[2] - SB[2], d = Math.hypot(dx, dz), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const ux = dx / d, uz = dz / d, c = [SB[0] + ux * a, CAL.EY, SB[2] + uz * a]; return [c[0] - uz * h, CAL.EY, c[2] + ux * h]; })();
const footRot = [[[1, 0, 0], 18], [[0, 0, 1], +(CAL.TILT - 90).toFixed(4)]];
const kneePole = A => add(mul(add(HT, A), 0.5), [0, 0, 0.6]);
const P = build(DUR, {
  pelvis: r4(P0), hips: HIPS,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(WB), finger: r4(nrm(CAL.FB)), normal: [0, 1, 0], pole: r4(ELB),
      touch: { clear: 0.0015, from: 0.0, solve: 'bisect', iters: 16, toward: 'head' } },
    right: { mode: 'floor', at: CAL.RH, finger: CAL.RF, pole: [0.22, 0.55, 0.05] },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: r4(ankB), rot: footRot, pole: r4(add(mul(add(HB, ankB), 0.5), [0, 0, 0.6])) },
    right: { mode: 'free', frame: 'world', ankle: t => r4(ankTop(t)), rot: footRot, pole: t => r4(kneePole(ankTop(t))) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift, effort: t => Math.max(lift(t), 0.3) });
export const probe = { ankTop, ELB, SB, HT, C, ankRest };
export default {
  id: 'h-side-lying-leg-circle', name: '侧卧单腿画圈', nameEn: 'Side-Lying Leg Circles',
  sourceBatch: 'fitness-b6',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-abductors', 'glutes'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.42, 0.9], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 2.1, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.1,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'leftElbow'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.2, 0, 0.17] }],
  keyFrames: [0.2, 2.1, 3.3, 8.0],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'upperArmL|torso', 'forearmL|torso', 'handL|head', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
