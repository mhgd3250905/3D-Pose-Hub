// t-supine-chin-tuck-head-lift 仰卧收下巴抬头 (supine craniocervical flexion + head lift, deep neck flexor endurance) · neck-relief r1
// batch 2 (2026-12-01), backlog, not in any App. Standard: tools/neck-relief-r1/standards/t-supine-chin-tuck-head-lift.md.
// Lying on the back, knees bent, feet flat, arms long by the sides. First a small nod (chin tucked, as if making a double chin while
// lying), then, keeping the tuck, the head lifts just clear of the mat and holds; it lowers, then the nod releases. 2 reps per 12 s
// loop: nod 0.3-1.0 s, lift 1.0-1.7 s, hold to 4.6 s, lower to 5.2 s, release to 5.8 s. The dose is a longer hold (text / voice).
// Head motion is V5-only (spec v5r2.head 5-number rows, tools/neck-relief-r1/v5/v5r2-ext.js): the nod is extra head flexion; the
// lift is extra neck flexion. Calibrated 2026-12-01 on the V5 body in this supine pose (sweep of neck x head rows, lowest head
// skin above the mat): with a straight neck the head floats 30.6 mm above the mat, so at rest the neck extends NECK0 = -7.5 deg and the
// head rests on it (no pillow); each degree of nod needs COMP = 0.41 deg more neck extension to keep the back of the head on the mat;
// LIFT = 5 deg of neck flexion raises it about 20 mm. Frame: head -X, face up (+Y), body left -Z.
import { build } from '../lib/home-anim.mjs';
import { perFrame, mix, win } from '../lib/flare2-r2.mjs';
import { supineBody, supineQa, MAT } from '../lib/neck-relief-floor-r1.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 12, REP = 6, NECK0 = -7.5, COMP = 0.41, NOD = 12, LIFT = 5;
const k = t => ((t % REP) + REP) % REP;
const nodW = t => win(k(t), 0.3, 1.0) * (1 - win(k(t), 5.2, 5.8));
const liftW = t => win(k(t), 1.0, 1.7) * (1 - win(k(t), 4.6, 5.2));
const rowAt = t => [0, 0, 0, NECK0 - COMP * NOD * nodW(t) + LIFT * liftW(t), NOD * nodW(t)];
const P = build(DUR, supineBody(), { stretch: liftW });
export default {
  id: 't-supine-chin-tuck-head-lift', name: '仰卧收下巴抬头', nameEn: 'Supine Chin Tuck Head Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => rowAt(t).map(x => +x.toFixed(2))) },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  // low side view so the nod and the small lift read
  camera: { dir: [0.15, 0.25, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 0.9, 3.0],
  qa: supineQa,
  neckRelief: { ...STATUS, batch: 2 },
};
