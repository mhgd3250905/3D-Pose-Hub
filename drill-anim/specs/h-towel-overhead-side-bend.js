// h-towel-overhead-side-bend 毛巾过头侧屈 (towel overhead side bend) · fitness-b10 (Hark, 2026-12-04, branch qua/fitness-b10-hark).
// Standing tall, feet a little wider than the hips, a towel held by its two ends in a wide overhand grip and raised overhead, pulled
// taut (elbows soft). Keeping the hips square and still, bend the trunk sideways to the right, hold 2 s, come back to tall, then the
// same to the left. Trunk, arms and head move as one (neck neutral), no twisting, no leaning forward or back.
// 8.5 s loop (255 frames) = right then left, 4.25 s each: still 0-0.15 s, bend 0.15-1.15 s, hold 1.15-3.15 s, up 3.15-4.05 s, still
// 4.05-4.25 s; t = 0 = 8.5 s upright (loop closes). Seam fix (2026-12-04): the 8 s / 240-frame version still eased in its last frames
// (f239 -> f0 decoded seam 0.322 on the render machine, gate 0.25); now 0.35 s of exact neutral straddles the loop point (and the
// side change): f249..f254 and f0..f4 are the same pose. (8.5 s: the capture plan needs whole frames at 30 fps and at 12 fps preview.)
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Body as h-db-side-bend
// (fitness-b9, branch qua/fitness-b9-hark): both feet planted, pelvis fixed, the chest (and head) rotate about world Z at the waist.
// Waist roll sign: a + roll about world Z leans to the body RIGHT (checked on the V5 joints: -20 put the head 156 mm to +X = body
// left), as b9 h-db-side-bend round 4 found; so the right bend (first half) is +BEND. (The b10 brief said + = left; the sandbox joint
// readings say otherwise.)
// Arms: rigid with the trunk (chest coordinates, constant): upper arms ABD deg out from vertical and AZ forward, forearms bent ELB deg
// forward (elbows soft, elbow pits forward), palms forward (overhand), thumbs toward each other, so each fist's grip channel
// (V5 hand bind +Z = thumb side) runs along the towel. Hand frame as h-db-bent-over-y-raise (fitness-b9).
// Grip: v5.grip right + v5.grip2 left (r 16 mm, no dumbbell, as the b9 two-dumbbell set-up); the towel is a spec band from the left
// grip channel centre to the right one (fixed in each hand bone, so it cannot slide in the fists).
// Round 2: round 1 bent the forearms toward the midline (elbows pointing out) and read V5 elbow pinch 0.842 (hub 0.989); a hub
// forearm roll (elbowTwist +-10) did not move it. The elbow pit now faces forward (forearms bend a few degrees forward, elbows point
// back), palms still forward: V5 pinch 0.852 / 0.853.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, win } from './_fb3h-body.mjs';

const DUR = 8.5, SIDE = 4.25;
export const CAL = { PY: 0.956, ANK_Y: 0.084, FX: 0.12, FZ: 0.035, BEND: 20, ABD: 27, AZ: 0.10, ELB: 7, PIT: 'front', CX: -0.09564, CY: -0.02992, DBZ: -0.006 };
const D2R = Math.PI / 180;
export const bendOf = t => { const x = ((t % SIDE) + SIDE) % SIDE; return x < 3.15 ? win(x, 0.15, 1.15) : 1 - win(x, 3.15, 4.05); };
// right bend (first half) = + angle, left bend (second half) = - angle
const angOf = t => { const u = ((t % DUR) + DUR) % DUR; return (u < SIDE ? 1 : -1) * CAL.BEND * bendOf(t); };
const foot = side => ({ mode: 'free', frame: 'world', ankle: r4([sg(side) * CAL.FX, CAL.ANK_Y, CAL.FZ]), rot: [],
  pole: r4([sg(side) * 0.12, CAL.PY - 0.05, 0.9]) });
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(s, c = CAL) {
  const g = sg(s), a = nrm([g * Math.sin(c.ABD * D2R), Math.cos(c.ABD * D2R), c.AZ]);
  const m0 = c.PIT === 'front' ? [0, 0, 1] : [-g, 0, 0], np = nrm(sub(m0, mul(a, dot(m0, a))));
  const F = nrm(add(a, mul(np, Math.tan(c.ELB * D2R))));
  const f0 = [0, 0, 1], n = nrm(sub(f0, mul(F, dot(f0, F))));                     // palm forward (overhand)
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(np, -0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]), thumb: zL };
}
const hand = s => { const A = arm(s); return { mode: 'free', frame: 'chest', relax: 0, wrist: r4(A.W), finger: r4(A.finger), normal: r4(A.normal), poleUp: r4(A.pole) }; };
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 0, 1], t => +angOf(t).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { bend: t => bendOf(t) });
export const probe = { bendOf, angOf, arm };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-towel-overhead-side-bend', name: '毛巾过头侧屈', nameEn: 'Towel Overhead Side Bend',
  sourceBatch: 'fitness-b10',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'lats'], side: 'both', pulseTrack: 'bend', pulseBase: 0.4 },
  camera: { dir: [-0.15, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'band', from: { bone: 'leftHand', offset: [-CAL.CX, CAL.CY, CAL.DBZ] }, to: { bone: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ] }, r: 0.016, sag: 0, colour: '#b9b2a4' }],
  keyFrames: [0, 2.0, 6.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
