// t-tripod-headstand-prep 三点头倒立预备 (tripod headstand set-up) · b-boy r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-tripod-headstand-prep.md.
// The first stage of the tripod headstand: hands flat on the mat shoulder-width, fingers forward toward the head; the top of the head
// on the mat ~18 cm in front of the hands so head and hands make a triangle; elbows bent and over the wrists, pointing back. Feet
// planted close in on the balls of the feet. From soft knees the legs push long, so the hips rise over the head-hands triangle and the
// weight sits mostly on the hands (the neck stays neutral and carries little); hold, soften. The tuck (knees onto the arms, feet off)
// is the next stage and is not drawn (knee-on-arm contact is where the V5 body is weakest).
// Frame of h-pike-pushup: head toward -X, face toward +X (the hands), body left +Z. Solver: px, py, h0 (trunk pitch) keep the crown on
// the mat at x = 0 and the legs straight while the feet walk in; hands and the stance foot stay planted.
import { build } from '../lib/home-anim.mjs';
import { win } from '../lib/flare2-r2.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
// V5 proportions (2026-12-01): the crown is 35.2 cm from the shoulders (a real adult ~26-28 cm). A trunk-pitch sweep with the crown on
// the mat (crown pinned, tools/neck-relief-r1 calibration) gives the shoulder and hip positions per pitch; with the hands 34 cm ahead
// of the crown the elbows straighten as the trunk comes up (rounds 1-2: 146-178 deg). Hands HX = 18 cm ahead of the crown keep the
// elbows ~90-100 deg from feet-out (trunk ~69 deg) to feet-in (~80 deg, hips over the head-hands triangle, centroid x ~0.12).
// The elbows are not constrained; the straight legs and the crown on the mat set the trunk pitch (solver h0).
const DUR = 12, HX = 0.18, HZ = 0.17, FZ = 0.10, MAT = 0.006;
// Round 7 (2026-12-02 review): FX_IN 0.68 -> 0.72. At 0.68 the hold put the hips at x 87 mm and the shoulders 9 mm from the crown,
// i.e. stacked over the head (neck-loaded). Feet in (0.55) tips the trunk past vertical (hips -31 mm); 0.72 puts the hips on the
// head-hands centroid (~120 mm) and the shoulders 25 mm toward the hands.
const FX_IN = 0.72;
// crown = top of the head in the rig rest frame, a few mm inside the V5 skin (head top 1.726 at z 0.045); round 1 used the front of
// the crown (z 0.065), which tipped the trunk away from the hands
const CROWN = [0, 1.722, 0.045];
// Feet stay planted (round 6 change: alternating walk-in steps made the planted leg overreach, its foot lifted up to 14 mm and the hub
// clamped it). The hips rise by straightening the knees instead: soft knees 145 deg with the hips low and behind, push the legs long
// to 176 deg so the hips come up over the head-hands triangle, hold, soften again. 12 s loop: rise 0.6-3.4 s, hold to 8.0 s, lower to
// 10.8 s, rest.
const up = t => win(t, 0.6, 3.4) * (1 - win(t, 8.0, 10.8));
const KNEE0 = 145, KNEE1 = 176;
// Round 8 (2026-12-02 user review of the r7 sample): with no pole the knees bent backward (knee 20-178 mm above the hip-ankle line,
// i.e. hyperextended). Knee flexion must carry the knee toward the hands and the floor, so a pole below the hip-ankle line.
const KNEE_POLE = [0.30, 0.20];
const foot = (s) => ({ mode: 'floor', at: [FX_IN, s === 'left' ? FZ : -FZ], heading: -90, pitch: 48, lift: MAT, pole: [KNEE_POLE[0], KNEE_POLE[1], s === 'left' ? FZ : -FZ] });
const hand = (s) => ({ mode: 'floor', at: [HX, s === 'left' ? HZ : -HZ], finger: [-1, s === 'left' ? 0.12 : -0.12], poleUp: [s === 'left' ? 0.25 : -0.25, 0.9, 0.2], clear: MAT });   // rest-frame point: elbows bend toward the feet, slightly out
const P = build(DUR, {
  pelvis: [0.20, 0.80, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 70]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'reach', limb: 'rightLeg', angle: t => +(KNEE0 + (KNEE1 - KNEE0) * up(t)).toFixed(3), weight: 6 }, { type: 'reach', limb: 'leftLeg', angle: t => +(KNEE0 + (KNEE1 - KNEE0) * up(t)).toFixed(3), weight: 6 },
    // crown point target MAT - 1 mm: at MAT + 6 mm the V5 head skin hovered 8 mm above the mat in the hold (round 3)
    { type: 'point', at: CROWN, axis: [0, 1, 0], value: MAT - 0.001, weight: 12 },
    { type: 'point', at: CROWN, axis: [1, 0, 0], value: 0, weight: 12 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.5, py: 0.5, h0: 0.01 }, iters: 80 },
}, { up });
export default {
  id: 't-tripod-headstand-prep', name: '三点头倒立预备', nameEn: 'Tripod Headstand Set-Up',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.25, 0.2, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 0.8, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, height: 800, cx: 512, cy: 520 },
  stillAt: 5.0,
  shadow: { joints: ['rightPalm', 'leftPalm', 'rightToe', 'leftToe', 'pelvis', 'head'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.45, 0, 0], size: [1.83, 0.61, MAT] }],
  keyFrames: [0.2, 5.0, 11.5],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 168, when: 'params.up>0.999' }, { j: 'knee.left', min: 168, when: 'params.up>0.999' }],
    allowContact: [],
  },
  neckRelief: { ...STATUS, batch: 3, series: 'bboy' },
};
