// h-kneeling-forearm-wiper 跪撑前臂左右摆 (kneeling forearm wiper) · fitness-yao (Hark, 2026-12-07, branch hark/fitness-yao; r2 of
// h-prone-forearm-wiper, which lay flat with the upper arms on the mat — wrong). Source: B站「刀刻特Yao」云上雨刷 (candidates-yao-w1 #4).
// Kneeling forearm prop: knees on the floor, body in the kneeling-plank line of h-kneeling-forearm-plank-towel-reach (head -X, face down
// -Y, body left = +Z). Upper arms vertical, each elbow on the floor right under its shoulder, forearms flat on the floor pointing toward
// the head. The elbows stay put and act as pivots while both forearms sweep together across the floor like windscreen wipers: the
// shoulders turn in (forearm toward the middle) on one side and out on the other, through the middle, then the other way.
// Elbow points EL: under the V5-rest shoulder joints, at the elbow-on-floor height of the towel-reach support arm; the wrist moves on a
// circle of radius FA around EL at wrist-on-floor height, angle TH(t) from straight toward the head (+ = toward the body's left, +Z).
// The elbow angle stays ~90 deg (vertical upper arm, horizontal forearm). Loop 8 s: middle 0.4, to the left 1.6, hold 0.4,
// through the middle to the right 3.2, hold 0.4, back to the middle 1.6, 0.4.
import { build, keys, REST, restPtW, UA, FA, r4 } from './_home-armfix-r1.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const DUR = 8;
export const CAL = { PY: 0.18, EY: 0.050, WY: 0.0304, TH: 38 };
const th = keys([[0, 0], [0.4, 0], [2.0, 1], [2.4, 1], [5.6, -1], [6.0, -1], [7.6, 0]], DUR);
const pelvis = [0.405, CAL.PY, 0];
const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -16.4]] };
const SHW = s => restPtW(hips, pelvis, REST.shoulder(s));
const elbow = s => { const S = SHW(s), dy = S[1] - CAL.EY, dx = Math.sqrt(Math.max(0, UA ** 2 - dy ** 2)); return r4([S[0] - dx, CAL.EY, S[2]]); };
const dir = t => { const a = CAL.TH * th(t) * Math.PI / 180; return [-Math.cos(a), 0, Math.sin(a)]; };
const fa = Math.sqrt(FA ** 2 - (CAL.EY - CAL.WY) ** 2);
const wrist = (s, t) => { const E = elbow(s), d = dir(t); return r4([E[0] + d[0] * fa, CAL.WY, E[2] + d[2] * fa]); };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => wrist(s, t), finger: t => r4(dir(t)), normal: [0, -1, 0],
  pole: t => { const E = elbow(s), S = SHW(s), W = wrist(s, t); return r4(E.map((x, i) => x + 2 * (x - (S[i] + W[i]) / 2))); } });
const P = build(DUR, {
  pelvis, hips,
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [1.2201, 0.096], heading: -90, pitch: 62, pole: [0.830, 0.057, 0.099] },
    right: { mode: 'floor', at: [1.2201, -0.096], heading: -90, pitch: 62, pole: [0.830, 0.057, -0.099] },
  },
}, { sweep: t => Math.abs(th(t)) });
export const probe = { wrist, elbow, dir, th, SHW };
export default {
  id: 'h-kneeling-forearm-wiper', name: '跪撑前臂左右摆', nameEn: 'Kneeling Forearm Wiper',
  sourceBatch: 'fitness-yao', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } },
  highlight: { groups: ['rotator-cuff', 'scapular'], side: 'both', pulseTrack: 'sweep', pulseBase: 0.3 },
  camera: { dir: [-0.8, 0.75, -0.55], fit: ['head', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.14, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 715, cx: 509, cy: 526 },
  stillAt: 2.2, keyFrames: [0.2, 2.2, 4.0, 5.8],
  props: [],
  qa: {
    pins: ['footL', 'footR'].map(c => ({ c, when: 'always' })),
    jointPins: ['leftKnee', 'rightKnee', 'leftElbow', 'rightElbow', 'pelvis', 'shoulderCenter'].map(j => ({ j })),
    allowContact: ['kneeL|floor', 'kneeR|floor', 'forearmL|floor', 'forearmR|floor', 'handL|floor', 'handR|floor', 'footL|floor', 'footR|floor'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
